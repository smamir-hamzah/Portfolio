from django.conf import settings
from django.http import FileResponse, Http404, HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.clickjacking import xframe_options_sameorigin
from django.views.decorators.http import require_GET, require_POST

from .forms import ContactMessageForm
from .models import (
	About,
	ContactInfo,
	Education,
	PortfolioMedia,
	Profile,
	Project,
	Skill,
)


def _file_url(request, field):
	return request.build_absolute_uri(field.url) if field else None


def _json_object_or_404(queryset, **filters):
	try:
		return get_object_or_404(queryset, **filters)
	except Http404:
		return None


@require_GET
def profile_data(request):
	profile = _json_object_or_404(Profile.objects, singleton_key=1)
	if profile is None:
		return JsonResponse({'error': 'Profile not found.'}, status=404)
	return JsonResponse({
		'name': profile.name,
		'professional_title': profile.professional_title,
		'profile_image': _file_url(request, profile.profile_image),
		'profile_photo': _file_url(request, profile.profile_image),
		'cover_image': _file_url(request, profile.cover_image),
		'description': profile.description,
		'resume': _file_url(request, profile.resume),
		'email': profile.email,
		'location': profile.location,
		'github': profile.github,
		'linkedin': profile.linkedin,
		'website': profile.website,
	})


@xframe_options_sameorigin
@require_GET
def resume_preview(request):
	profile = _json_object_or_404(Profile.objects, singleton_key=1)
	if profile is None or not profile.resume:
		return JsonResponse({'error': 'Résumé not found.'}, status=404)
	return FileResponse(profile.resume.open('rb'), content_type='application/pdf')


@require_GET
def about_data(request):
	about = _json_object_or_404(About.objects, singleton_key=1)
	if about is None:
		return JsonResponse({'error': 'About section not found.'}, status=404)
	return JsonResponse({
		'heading': about.heading,
		'description': about.description,
		'biography': about.biography,
		'image': _file_url(request, about.image),
	})


@require_GET
def education_data(request):
	return JsonResponse([
		{
			'institution': education.institution,
			'degree': education.degree,
			'field_of_study': education.field_of_study,
			'start_date': education.start_date.isoformat(),
			'end_date': education.end_date.isoformat() if education.end_date else None,
			'is_current': education.is_current,
			'description': education.description,
			'logo': _file_url(request, education.logo),
			'display_order': education.display_order,
		}
		for education in Education.objects.all()
	], safe=False)


@require_GET
def skills_data(request):
	return JsonResponse([
		{
			'name': skill.name,
			'category': skill.category,
			'category_display': skill.get_category_display(),
			'description': skill.description,
			'icon': _file_url(request, skill.icon),
			'proficiency': skill.proficiency,
			'display_order': skill.display_order,
		}
		for skill in Skill.objects.all()
	], safe=False)


def _project_data(request, project):
	return {
		'title': project.title,
		'slug': project.slug,
		'short_description': project.short_description,
		'full_description': project.full_description,
		'thumbnail': _file_url(request, project.thumbnail),
		'images': [
			{
				'url': _file_url(request, image.image),
				'alt_text': image.alt_text,
				'display_order': image.display_order,
			}
			for image in project.images.all()
		],
		'technologies': project.technologies if isinstance(project.technologies, list) else [],
		'github_url': project.github_url,
		'live_url': project.live_url,
		'featured': project.featured,
		'completion_date': (
			project.completion_date.isoformat() if project.completion_date else None
		),
	}


@require_GET
def projects_data(request):
	projects = Project.objects.prefetch_related('images').all()
	return JsonResponse([_project_data(request, project) for project in projects], safe=False)


@require_GET
def project_detail_data(request, slug):
	project = _json_object_or_404(
		Project.objects.prefetch_related('images'), slug=slug
	)
	if project is None:
		return JsonResponse({'error': 'Project not found.'}, status=404)
	return JsonResponse(_project_data(request, project))


@require_GET
def media_data(request):
	media_items = PortfolioMedia.objects.all()
	return JsonResponse([
		{
			'title': item.title,
			'media_type': item.media_type,
			'image': _file_url(request, item.image),
			'video': _file_url(request, item.video),
			'youtube_url': item.youtube_url,
			'youtube_video_id': item.youtube_video_id,
			'description': item.description,
			'featured': item.featured,
			'display_order': item.display_order,
			'created_at': item.created_at.isoformat(),
		}
		for item in media_items
	], safe=False)


@ensure_csrf_cookie
@require_GET
def contact_data(request):
	contact = _json_object_or_404(ContactInfo.objects, singleton_key=1)
	if contact is None:
		return JsonResponse({'error': 'Contact information not found.'}, status=404)
	return JsonResponse({
		'contact_email': contact.contact_email,
		'phone': contact.phone,
		'location': contact.location,
		'linkedin': contact.linkedin,
		'github': contact.github,
		'facebook': contact.facebook,
	})


@require_POST
def contact_message(request):
	form = ContactMessageForm(request.POST)
	if not form.is_valid():
		return JsonResponse({'errors': form.errors.get_json_data()}, status=400)
	form.save()
	return JsonResponse({'message': 'Your message has been received.'}, status=201)


def react_app(request, path=''):
	index_file = settings.BASE_DIR / 'static' / 'frontend' / 'index.html'
	try:
		return HttpResponse(
			index_file.read_text(encoding='utf-8'),
			content_type='text/html',
		)
	except FileNotFoundError:
		return JsonResponse({'error': 'Frontend build is not available.'}, status=404)
