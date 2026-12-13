# Developer Portfolio

Django manages portfolio content and uploads. React, Tailwind CSS, and Framer Motion provide the public interface; Django exposes read-only JSON views and stores contact messages in the admin. The page order is Hero, About, Education, Skills, Projects, Media, and Contact, with content sourced from Django records.

## Local Development

Install Python dependencies and migrate the database:

```sh
python -m pip install -r requirements.txt
python manage.py migrate
```

Start Django and React in separate terminals:

```sh
python manage.py runserver
```

```sh
cd frontend
npm install
npm run dev
```

The React development server proxies `/data/`, `/contact/`, `/media/`, and `/resume-preview/` to Django at `127.0.0.1:8000`. Set `VITE_API_BASE_URL` in `frontend/.env` only when the API is hosted at a different origin.

Create an admin account with `python manage.py createsuperuser`, then manage public content at `/admin/`. The public profile, About section, and contact information each allow one record. Other portfolio content is managed as multiple records.

The Profile admin entry manages both hero images (`profile_image` and `cover_image`). The profile JSON endpoint returns their media URLs; `profile_photo` remains available as a compatibility alias for `profile_image`.

## Production

Set `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=false`, and `DJANGO_ALLOWED_HOSTS`. Set `DATABASE_URL` to a PostgreSQL connection URL to use PostgreSQL; SQLite is the default for local development.
Production settings enable HTTPS redirects, secure session/CSRF cookies, and one-year HSTS by default. Set `DJANGO_SECURE_SSL_REDIRECT` or `DJANGO_SECURE_HSTS_SECONDS` explicitly when your trusted hosting proxy terminates TLS or your deployment needs different policy.

Build React and collect static assets before starting the production WSGI server:

```sh
cd frontend && npm ci && npm run build
cd .. && python manage.py collectstatic --noinput
```

Django serves the React entry point and WhiteNoise serves collected static assets. Uploaded media is stored under `MEDIA_ROOT`; production deployments should persist that directory and serve `/media/` through the hosting web server or a configured media storage backend.

## Public Data

- `GET /data/profile/`
- `GET /resume-preview/` (inline PDF résumé for the About preview)
- `GET /data/about/`
- `GET /data/education/`
- `GET /data/skills/`
- `GET /data/projects/`
- `GET /data/projects/<slug>/`
- `GET /data/media/` (first 100 ordered items)
- `GET /data/contact/`
- `POST /contact/` (CSRF protected; form fields: `name`, `email`, `message`)