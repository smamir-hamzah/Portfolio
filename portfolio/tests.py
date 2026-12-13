from io import BytesIO
from tempfile import TemporaryDirectory

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.db import IntegrityError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase, override_settings
from PIL import Image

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
from .utils import extract_youtube_video_id


def make_image_upload(name='sample.png', image_format='PNG'):
	image = Image.new('RGB', (4, 4), color='green')
	output = BytesIO()
	image.save(output, format=image_format)
	return SimpleUploadedFile(name, output.getvalue(), content_type=f'image/{image_format.lower()}')


class PortfolioEndpointTests(TestCase):
	def setUp(self):
		self.profile = Profile.objects.create(
			name='Ada Example',
			professional_title='Software Developer',
			description='Builds useful software.',
			email='ada@example.com',
			location='London',
		)
		About.objects.create(
			heading='About Ada',
			description='A short introduction.',
			biography='A longer biography.',
		)
		Education.objects.create(
			institution='Example University',
			degree='BSc',
			field_of_study='Computer Science',
			start_date='2020-09-01',
			end_date='2024-06-01',
		)
		Skill.objects.create(name='Python', category=Skill.Category.PROGRAMMING)
		self.project = Project.objects.create(
			title='Portfolio Engine',
			slug='portfolio-engine',
			short_description='A concise project summary.',
			full_description='A longer project description.',
			technologies=['Python', 'Django'],
			featured=True,
		)
		PortfolioMedia.objects.create(
			title='Talk recording',
			media_type=PortfolioMedia.MediaType.YOUTUBE,
			youtube_url='https://youtu.be/abcdefghijk',
		)
		ContactInfo.objects.create(contact_email='hello@example.com')

	def test_all_read_endpoints_return_expected_json(self):
		endpoints = (
			'/data/profile/',
			'/data/about/',
			'/data/education/',
			'/data/skills/',
			'/data/projects/',
			'/data/media/',
			'/data/contact/',
		)
		for endpoint in endpoints:
			with self.subTest(endpoint=endpoint):
				response = self.client.get(endpoint)
				self.assertEqual(response.status_code, 200)
				self.assertEqual(response.headers['Content-Type'], 'application/json')

		self.assertEqual(self.client.get('/data/profile/').json()['name'], 'Ada Example')
		self.assertEqual(self.client.get('/data/projects/').json()[0]['technologies'], ['Python', 'Django'])
		self.assertEqual(
			self.client.get('/data/projects/portfolio-engine/').json()['slug'],
			'portfolio-engine',
		)
		self.assertEqual(self.client.get('/data/media/').json()[0]['youtube_video_id'], 'abcdefghijk')

	def test_profile_endpoint_exposes_admin_uploaded_hero_images(self):
		with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
			self.profile.profile_image = make_image_upload('profile.png')
			self.profile.cover_image = make_image_upload('cover.png')
			self.profile.save()

			data = self.client.get('/data/profile/').json()

		self.assertEqual(
			data['profile_image'],
			'http://testserver/media/profile/photos/profile.png',
		)
		self.assertEqual(data['profile_photo'], data['profile_image'])
		self.assertEqual(
			data['cover_image'],
			'http://testserver/media/profile/covers/cover.png',
		)

	def test_resume_preview_streams_pdf_for_same_origin_embedding(self):
		with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
			self.profile.resume = SimpleUploadedFile(
				'resume.pdf',
				b'%PDF-1.7 test document',
				content_type='application/pdf',
			)
			self.profile.save()

			response = self.client.get('/resume-preview/')
			content = b''.join(response.streaming_content)

		self.assertEqual(response.status_code, 200)
		self.assertEqual(response.headers['Content-Type'], 'application/pdf')
		self.assertEqual(response.headers['X-Frame-Options'], 'SAMEORIGIN')
		self.assertIn(b'%PDF-1.7', content)

	def test_missing_records_and_invalid_slug_return_json_404(self):
		self.assertEqual(self.client.get('/data/projects/missing-project/').status_code, 404)
		response = self.client.get('/data/projects/missing-project/')
		self.assertEqual(response.headers['Content-Type'], 'application/json')

	def test_contact_post_requires_csrf_and_stores_valid_message(self):
		csrf_client = Client(enforce_csrf_checks=True)
		csrf_client.get('/data/contact/')
		token = csrf_client.cookies['csrftoken'].value
		payload = {
			'name': 'Visitor',
			'email': 'visitor@example.com',
			'message': 'I would like to discuss a project.',
		}
		rejected = csrf_client.post('/contact/', payload)
		self.assertEqual(rejected.status_code, 403)

		response = csrf_client.post(
			'/contact/', payload, HTTP_X_CSRFTOKEN=token
		)
		self.assertEqual(response.status_code, 201)
		self.assertEqual(ContactMessage.objects.count(), 1)

	def test_admin_registers_every_content_model(self):
		registered = {
			Profile,
			About,
			Education,
			Skill,
			Project,
			ProjectImage,
			PortfolioMedia,
			ContactInfo,
			ContactMessage,
		}
		self.assertTrue(registered.issubset(admin.site._registry))

	def test_project_image_relationship_and_singleton_constraint(self):
		with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
			project_image = ProjectImage.objects.create(
				project=self.project,
				image=make_image_upload(),
				alt_text='Project screenshot',
			)
		self.assertEqual(self.project.images.get(), project_image)
		self.assertEqual(self.profile.singleton_key, 1)
		with self.assertRaises(IntegrityError):
			Profile.objects.create(
				name='Another profile',
				professional_title='Developer',
				description='Duplicate singleton.',
			)


class PortfolioAdminPageTests(TestCase):
	def test_content_admin_forms_render(self):
		admin_user = get_user_model().objects.create_superuser(
			username='portfolio-admin',
			email='admin@example.com',
			password='test-password',
		)
		self.client.force_login(admin_user)
		for path in (
			'/admin/portfolio/profile/add/',
			'/admin/portfolio/about/add/',
			'/admin/portfolio/contactinfo/add/',
			'/admin/portfolio/portfoliomedia/add/',
			'/admin/portfolio/project/add/',
		):
			with self.subTest(path=path):
				response = self.client.get(path)
				self.assertEqual(response.status_code, 200)

		Profile.objects.create(
			name='Profile owner',
			professional_title='Developer',
			description='Profile description.',
		)
		response = self.client.get('/admin/portfolio/profile/1/change/')
		self.assertEqual(response.status_code, 200)
		self.assertContains(response, 'profile_image')
		self.assertContains(response, 'cover_image')


class PortfolioMediaValidationTests(TestCase):
	def test_youtube_id_extraction_supports_standard_video_urls(self):
		urls = (
			'https://www.youtube.com/watch?v=abcdefghijk',
			'https://youtu.be/abcdefghijk?t=42',
			'https://youtube.com/shorts/abcdefghijk',
			'https://youtube.com/embed/abcdefghijk',
		)
		for url in urls:
			with self.subTest(url=url):
				self.assertEqual(extract_youtube_video_id(url), 'abcdefghijk')
		self.assertIsNone(extract_youtube_video_id('https://example.com/video'))

	def test_photo_requires_an_image_and_rejects_unrelated_media(self):
		photo = PortfolioMedia(
			title='Portrait',
			media_type=PortfolioMedia.MediaType.PHOTO,
			image=make_image_upload(),
		)
		photo.full_clean()

		missing_image = PortfolioMedia(
			title='Missing photo',
			media_type=PortfolioMedia.MediaType.PHOTO,
		)
		with self.assertRaises(ValidationError):
			missing_image.full_clean()

	def test_uploaded_video_requires_supported_extension(self):
		media = PortfolioMedia(
			title='Clip',
			media_type=PortfolioMedia.MediaType.VIDEO,
			video=SimpleUploadedFile('clip.mp4', b'\x00\x00\x00\x18ftypisom0000'),
		)
		media.full_clean()
		media.video = SimpleUploadedFile('clip.exe', b'not-a-video')
		with self.assertRaises(ValidationError):
			media.full_clean()

	def test_pdf_validator_checks_content_signature(self):
		profile = Profile(
			name='Resume owner',
			professional_title='Developer',
			description='Profile description',
			resume=SimpleUploadedFile('resume.pdf', b'%PDF-1.7 content'),
		)
		profile.full_clean()
		profile.resume = SimpleUploadedFile('fake.pdf', b'not-a-pdf')
		with self.assertRaises(ValidationError):
			profile.full_clean()

	def test_youtube_media_requires_valid_youtube_url(self):
		media = PortfolioMedia(
			title='Recording',
			media_type=PortfolioMedia.MediaType.YOUTUBE,
			youtube_url='https://www.youtube.com/watch?v=abcdefghijk',
		)
		media.full_clean()
		media.youtube_url = 'https://example.com/not-youtube'
		with self.assertRaises(ValidationError):
			media.full_clean()
