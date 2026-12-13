from django.contrib import admin
from django.utils.html import format_html

from .models import (
    About,
    ContactInfo,
    ContactMessage,
    Education,
    PortfolioMedia,
    Profile,
    Project,
    ProjectImage,
    Skill,
)


def image_preview(field):
    if not field:
        return 'No image uploaded'
    return format_html(
        '<img src="{}" style="max-height: 120px; max-width: 200px; object-fit: contain;">',
        field.url,
    )


class SingletonAdmin(admin.ModelAdmin):
    readonly_fields = ('singleton_key',)

    def has_add_permission(self, request):
        return not self.model.objects.exists()


@admin.register(Profile)
class ProfileAdmin(SingletonAdmin):
    list_display = ('name', 'professional_title', 'email', 'location', 'updated_at')
    search_fields = ('name', 'professional_title', 'email', 'location')
    readonly_fields = (
        'singleton_key', 'created_at', 'updated_at',
        'profile_image_preview', 'cover_image_preview',
    )
    fieldsets = (
        ('Profile', {'fields': ('name', 'professional_title', 'description')}),
        ('Hero images and resume', {
            'fields': (
                'profile_image', 'profile_image_preview',
                'cover_image', 'cover_image_preview',
                'resume',
            ),
        }),
        ('Contact and links', {
            'fields': ('email', 'location', 'github', 'linkedin', 'website'),
        }),
        ('Timestamps', {'fields': ('created_at', 'updated_at', 'singleton_key')}),
    )

    @admin.display(description='Current profile image')
    def profile_image_preview(self, obj):
        return image_preview(obj.profile_image)

    @admin.display(description='Current cover image')
    def cover_image_preview(self, obj):
        return image_preview(obj.cover_image)


@admin.register(About)
class AboutAdmin(SingletonAdmin):
    list_display = ('heading', 'updated_at')
    search_fields = ('heading', 'description', 'biography')
    readonly_fields = ('singleton_key', 'updated_at', 'image_preview')
    fieldsets = (
        (None, {'fields': ('heading', 'description', 'biography')}),
        ('Image', {'fields': ('image', 'image_preview')}),
        ('Metadata', {'fields': ('updated_at', 'singleton_key')}),
    )

    @admin.display(description='Current image')
    def image_preview(self, obj):
        return image_preview(obj.image)


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 1
    fields = ('image', 'image_preview', 'alt_text', 'display_order')
    readonly_fields = ('image_preview',)

    @admin.display(description='Current image')
    def image_preview(self, obj):
        return image_preview(obj.image)


@admin.register(ProjectImage)
class ProjectImageAdmin(admin.ModelAdmin):
    list_display = ('project', 'alt_text', 'display_order', 'created_at')
    search_fields = ('project__title', 'alt_text')
    list_select_related = ('project',)
    readonly_fields = ('created_at', 'image_preview')

    @admin.display(description='Current image')
    def image_preview(self, obj):
        return image_preview(obj.image)


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'featured', 'completion_date', 'display_order', 'updated_at')
    list_filter = ('featured', 'completion_date')
    search_fields = ('title', 'slug', 'short_description', 'full_description')
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ('created_at', 'updated_at', 'thumbnail_preview')
    inlines = (ProjectImageInline,)
    actions = ('mark_featured', 'unmark_featured')
    fieldsets = (
        ('Project', {'fields': ('title', 'slug', 'short_description', 'full_description')}),
        ('Media', {'fields': ('thumbnail', 'thumbnail_preview')}),
        ('Links and technologies', {
            'fields': ('technologies', 'github_url', 'live_url'),
        }),
        ('Publication', {
            'fields': ('featured', 'completion_date', 'display_order'),
        }),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )

    @admin.action(description='Mark selected projects as featured')
    def mark_featured(self, request, queryset):
        queryset.update(featured=True)

    @admin.action(description='Remove featured status from selected projects')
    def unmark_featured(self, request, queryset):
        queryset.update(featured=False)

    @admin.display(description='Current thumbnail')
    def thumbnail_preview(self, obj):
        return image_preview(obj.thumbnail)


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = (
        'institution', 'degree', 'field_of_study', 'start_date', 'end_date',
        'is_current', 'display_order',
    )
    list_filter = ('is_current', 'start_date')
    search_fields = ('institution', 'degree', 'field_of_study', 'description')
    readonly_fields = ('created_at', 'logo_preview')
    fieldsets = (
        ('Education', {'fields': ('institution', 'degree', 'field_of_study')}),
        ('Dates', {'fields': ('start_date', 'end_date', 'is_current')}),
        ('Details', {'fields': ('description', 'logo', 'logo_preview', 'display_order')}),
        ('Metadata', {'fields': ('created_at',)}),
    )

    @admin.display(description='Current logo')
    def logo_preview(self, obj):
        return image_preview(obj.logo)


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'proficiency', 'display_order')
    list_filter = ('category',)
    search_fields = ('name', 'description')
    ordering = ('display_order', 'name')
    readonly_fields = ('icon_preview',)
    fieldsets = (
        (None, {'fields': ('name', 'category', 'description', 'proficiency')}),
        ('Icon and order', {'fields': ('icon', 'icon_preview', 'display_order')}),
    )

    @admin.display(description='Current icon')
    def icon_preview(self, obj):
        return image_preview(obj.icon)


@admin.register(PortfolioMedia)
class PortfolioMediaAdmin(admin.ModelAdmin):
    list_display = ('title', 'media_type', 'featured', 'display_order', 'created_at')
    list_filter = ('media_type', 'featured', 'created_at')
    search_fields = ('title', 'description', 'youtube_url')
    readonly_fields = ('created_at', 'image_preview')
    fields = (
        'title', 'media_type', 'image', 'image_preview', 'video',
        'youtube_url', 'description', 'featured', 'display_order', 'created_at',
    )

    class Media:
        js = ('portfolio/js/media_admin.js',)

    @admin.display(description='Current image')
    def image_preview(self, obj):
        return image_preview(obj.image)


@admin.register(ContactInfo)
class ContactInfoAdmin(SingletonAdmin):
    list_display = ('contact_email', 'phone', 'location')
    search_fields = ('contact_email', 'phone', 'location')
    fieldsets = (
        ('Contact details', {'fields': ('contact_email', 'phone', 'location')}),
        ('Social links', {'fields': ('linkedin', 'github', 'facebook')}),
        ('Metadata', {'fields': ('singleton_key',)}),
    )


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'is_read', 'created_at')
    list_filter = ('is_read', 'created_at')
    search_fields = ('name', 'email', 'message')
    readonly_fields = ('name', 'email', 'message', 'created_at')
    fields = ('name', 'email', 'message', 'is_read', 'created_at')
    actions = ('mark_as_read',)

    @admin.action(description='Mark selected messages as read')
    def mark_as_read(self, request, queryset):
        queryset.update(is_read=True)
from django.contrib import admin

# Register your models here.
