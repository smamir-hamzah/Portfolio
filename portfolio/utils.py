from urllib.parse import parse_qs, urlparse

from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator


MAX_IMAGE_SIZE = 10 * 1024 * 1024
MAX_VIDEO_SIZE = 100 * 1024 * 1024
MAX_PDF_SIZE = 10 * 1024 * 1024


def _validate_size(upload, maximum, label):
    if upload and upload.size > maximum:
        maximum_mb = maximum // (1024 * 1024)
        raise ValidationError(f'{label} must be no larger than {maximum_mb} MB.')


def validate_image_file(upload):
    FileExtensionValidator(['jpg', 'jpeg', 'png', 'webp'])(upload)
    _validate_size(upload, MAX_IMAGE_SIZE, 'Image')


def validate_video_file(upload):
    FileExtensionValidator(['mp4', 'webm'])(upload)
    _validate_size(upload, MAX_VIDEO_SIZE, 'Video')
    if upload:
        position = upload.tell()
        header = upload.read(16)
        upload.seek(position)
        is_mp4 = upload.name.lower().endswith('.mp4') and header[4:8] == b'ftyp'
        is_webm = upload.name.lower().endswith('.webm') and header.startswith(b'\x1a\x45\xdf\xa3')
        if not (is_mp4 or is_webm):
            raise ValidationError('Video content must be a valid MP4 or WebM file.')


def validate_resume_file(upload):
    """Allow a résumé as a PDF or a shareable JPG/PNG image."""
    FileExtensionValidator(['pdf', 'jpg', 'jpeg', 'png'])(upload)
    _validate_size(upload, MAX_PDF_SIZE, 'Resume')
    if upload:
        position = upload.tell()
        header = upload.read(5)
        upload.seek(position)
        is_pdf = upload.name.lower().endswith('.pdf') and header.startswith(b'%PDF-')
        is_jpeg = upload.name.lower().endswith(('.jpg', '.jpeg')) and header.startswith(b'\xff\xd8\xff')
        is_png = upload.name.lower().endswith('.png') and header.startswith(b'\x89PNG\r\n\x1a\n')
        if not (is_pdf or is_jpeg or is_png):
            raise ValidationError('Resume must be a valid PDF, JPG, or PNG file.')


# Kept as an import-compatible alias for existing migrations.
validate_pdf_file = validate_resume_file


def extract_youtube_video_id(url):
    if not url:
        return None
    try:
        parsed = urlparse(url)
        host = (parsed.hostname or '').lower().removeprefix('www.')
    except ValueError:
        return None

    video_id = None
    if host == 'youtu.be':
        video_id = parsed.path.strip('/').split('/')[0]
    elif host in {'youtube.com', 'm.youtube.com', 'music.youtube.com'}:
        if parsed.path == '/watch':
            video_id = parse_qs(parsed.query).get('v', [None])[0]
        elif parsed.path.startswith(('/embed/', '/shorts/', '/live/')):
            video_id = parsed.path.split('/')[2]

    if video_id and len(video_id) == 11 and all(
        character.isalnum() or character in '_-' for character in video_id
    ):
        return video_id
    return None
