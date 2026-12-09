# Dawit Mulugeta Portfolio

A React and Vite portfolio deployed to GitHub Pages.

## Live site

https://dawitmulugeta23.github.io/Portifolio/

## Frontend and admin panel

The public portfolio is a static site: its projects, skills, certifications,
and other display content are bundled with the frontend. It does not need the
backend to load. The contact form sends messages through the Express API, which
emails them using the backend's SMTP configuration.

The admin panel is available at `/#/admin` and uses the Express API for login
and data management. Admin edits are stored by the backend and do not update
the public static portfolio automatically; update the frontend content and push
the change to `main` to publish it.

## Local development

```bash
cd frontend
npm ci
npm run dev
```

The frontend defaults to the deployed API. To use a different backend locally,
create `frontend/.env.local` and set `VITE_API_URL` to its API root, for example
`http://localhost:5000/api`. Configure the backend's `MONGODB_URI`, `SMTP_USER`,
`SMTP_PASS`, and optionally `EMAIL_TO` in `backend/.env` (or its hosting
provider's environment settings). Never commit SMTP credentials.

## Automatic deployment

The GitHub Actions workflow builds `frontend/` and deploys it to GitHub Pages
whenever frontend files are pushed to `main`. It can also be started manually
from the Actions tab. In the repository settings, configure Pages to use
**GitHub Actions** as its build and deployment source.

To use a different backend for the deployed site, add its API root as a
repository Actions variable named `VITE_API_URL`. The backend must have valid
MongoDB and SMTP configuration for contact messages to be delivered.
