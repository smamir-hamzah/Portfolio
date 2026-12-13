
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from .utils import (
    extract_youtube_video_id,
    validate_image_file,
    validate_resume_file,
    validate_video_file,
)


class SingletonModel(models.Model):
    singleton_key = models.PositiveSmallIntegerField(
        default=1,
        unique=True,
        editable=False,
    )

    class Meta:
        abstract = True


class Profile(SingletonModel):
    name = models.CharField(max_length=120)
    professional_title = models.CharField(max_length=160)
    profile_image = models.ImageField(
        upload_to='profile/photos/',
        blank=True,
        validators=[validate_image_file],
    )
    cover_image = models.ImageField(
        upload_to='profile/covers/',
        blank=True,
        validators=[validate_image_file],
    )
    description = models.TextField()
    resume = models.FileField(
        upload_to='profile/resumes/',
        blank=True,
        validators=[validate_resume_file],
        help_text='Upload a PDF, JPG, or PNG résumé (maximum 10 MB).',
    )
    email = models.EmailField(blank=True)
    location = models.CharField(max_length=160, blank=True)
    github = models.URLField(blank=True)
    linkedin = models.URLField(blank=True)
    website = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class About(SingletonModel):
    heading = models.CharField(max_length=160)
    description = models.TextField()
    biography = models.TextField(blank=True)
    image = models.ImageField(
        upload_to='about/',
        blank=True,
        validators=[validate_image_file],
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'About section'
        verbose_name_plural = 'About section'

    def __str__(self):
        return self.heading


class Education(models.Model):
    institution = models.CharField(max_length=180)
    degree = models.CharField(max_length=160)
    field_of_study = models.CharField(max_length=160, blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    description = models.TextField(blank=True)
    logo = models.ImageField(
        upload_to='education/logos/',
        blank=True,
        validators=[validate_image_file],
    )
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', '-start_date']
        verbose_name_plural = 'education'

    def __str__(self):
        return f'{self.degree} - {self.institution}'


class Skill(models.Model):
    class Category(models.TextChoices):
        PROGRAMMING = 'programming', 'Programming Languages'
        BACKEND = 'backend', 'Backend Development'
        FRONTEND = 'frontend', 'Frontend Development'
        DATABASE = 'database', 'Database'
        TOOLS = 'tools', 'Tools & Technologies'
        OTHER = 'other', 'Other'

    name = models.CharField(max_length=100)
    category = models.CharField(
        max_length=20,
        choices=Category.choices,
        default=Category.OTHER,
    )
    description = models.TextField(blank=True)
    icon = models.ImageField(
        upload_to='skills/icons/',
        blank=True,
        validators=[validate_image_file],
    )
    proficiency = models.PositiveSmallIntegerField(
        default=50,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['display_order', 'name']

    def __str__(self):
        return self.name


class Project(models.Model):
    title = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True)
    short_description = models.CharField(max_length=280)
    full_description = models.TextField()
    thumbnail = models.ImageField(
        upload_to='projects/thumbnails/',
        blank=True,
        validators=[validate_image_file],
    )
    technologies = models.JSONField(default=list, blank=True)
    github_url = models.URLField(blank=True)
    live_url = models.URLField(blank=True)
    featured = models.BooleanField(default=False)
    completion_date = models.DateField(null=True, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', '-featured', '-completion_date', 'title']

    def clean(self):
        from django.core.exceptions import ValidationError

        if not isinstance(self.technologies, list) or not all(
            isinstance(technology, str) for technology in self.technologies
        ):
            raise ValidationError({
                'technologies': 'Enter technologies as a JSON list of strings.'
            })

    def __str__(self):
        return self.title


class ProjectImage(models.Model):
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='images',
    )
    image = models.ImageField(
        upload_to='projects/gallery/',
        validators=[validate_image_file],
    )
    alt_text = models.CharField(max_length=180, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', 'id']

    def __str__(self):
        return f'{self.project.title} image {self.pk or "(new)"}'


class PortfolioMedia(models.Model):
    class MediaType(models.TextChoices):
        PHOTO = 'PHOTO', 'Photo'
        VIDEO = 'VIDEO', 'Uploaded Video'
        YOUTUBE = 'YOUTUBE', 'YouTube Video'

    title = models.CharField(max_length=160)
    media_type = models.CharField(max_length=10, choices=MediaType.choices)
    image = models.ImageField(
        upload_to='portfolio/photos/',
        blank=True,
        validators=[validate_image_file],
    )
    video = models.FileField(
        upload_to='portfolio/videos/',
        blank=True,
        validators=[validate_video_file],
    )
    youtube_url = models.URLField(blank=True)
    description = models.TextField(blank=True)
    featured = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', '-featured', '-created_at']
        verbose_name = 'portfolio media'
        verbose_name_plural = 'portfolio media'

    def clean(self):
        from django.core.exceptions import ValidationError

        errors = {}
        if self.media_type == self.MediaType.PHOTO:
            if not self.image:
                errors['image'] = 'Upload an image for photo media.'
            if self.video or self.youtube_url:
                errors['media_type'] = 'Photo media can only include an image.'
        elif self.media_type == self.MediaType.VIDEO:
            if not self.video:
                errors['video'] = 'Upload a video for uploaded video media.'
            if self.image or self.youtube_url:
                errors['media_type'] = 'Uploaded video media can only include a video.'
        elif self.media_type == self.MediaType.YOUTUBE:
            if not self.youtube_url:
                errors['youtube_url'] = 'Provide a YouTube URL.'
            elif not extract_youtube_video_id(self.youtube_url):
                errors['youtube_url'] = 'Enter a valid YouTube video URL.'
            if self.image or self.video:
                errors['media_type'] = 'YouTube media can only include a YouTube URL.'
        if errors:
            raise ValidationError(errors)

    @property
    def youtube_video_id(self):
        return extract_youtube_video_id(self.youtube_url)

    def __str__(self):
        return self.title


class ContactInfo(SingletonModel):
    contact_email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    location = models.CharField(max_length=160, blank=True)
    linkedin = models.URLField(blank=True)
    github = models.URLField(blank=True)
    facebook = models.URLField(blank=True)

    class Meta:
        verbose_name = 'contact information'
        verbose_name_plural = 'contact information'

    def __str__(self):
        return self.contact_email


class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    message = models.TextField(max_length=5000)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['is_read', '-created_at']

    def __str__(self):
        return f'Message from {self.name} ({self.created_at:%Y-%m-%d})'
