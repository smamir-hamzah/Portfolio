# Static portfolio

This folder is a standalone HTML, CSS, and JavaScript version of the portfolio for GitHub Pages.

## Publish on GitHub Pages

1. Upload the **contents** of this folder to a repository or a `gh-pages` branch.
2. In GitHub: **Settings → Pages**, choose that branch and its root folder.
3. Ensure `index.html` is at the publishing root.

It is fully static: the Django admin, database, uploads, and contact storage are not included. Update the email, social URLs, skills, and projects directly in `index.html` and `script.js`.

Place the profile photo and résumé in `media/`. To show a project screenshot, add its path as an `image` property on that project in `script.js`; selecting a project card opens its description and screenshot.
