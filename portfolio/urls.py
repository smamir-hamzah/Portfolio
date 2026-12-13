
from django.urls import path, re_path

from . import views

urlpatterns = [
	path('data/profile/', views.profile_data, name='profile-data'),
	path('resume-preview/', views.resume_preview, name='resume-preview'),
	path('data/about/', views.about_data, name='about-data'),
	path('data/education/', views.education_data, name='education-data'),
	path('data/skills/', views.skills_data, name='skills-data'),
	path('data/projects/', views.projects_data, name='projects-data'),
	path('data/projects/<slug:slug>/', views.project_detail_data, name='project-detail-data'),
	path('data/media/', views.media_data, name='media-data'),
	path('data/contact/', views.contact_data, name='contact-data'),
	path('contact/', views.contact_message, name='contact-message'),
	re_path(
		r'^(?!admin/|data/|contact/|media/|static/)(?P<path>.*)$',
		views.react_app,
		name='react-app',
	),
]