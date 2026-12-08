# Dawit Mulugeta Portfolio

A React and Vite portfolio deployed to GitHub Pages.

## Live site

https://dawitmulugeta23.github.io/Portifolio/

## Frontend and admin panel

The public portfolio is a static site: its projects, skills, certifications,
and other display content are bundled with the frontend. It does not need the
backend to load. The contact form opens the visitor's default email application.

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

To use the admin panel locally, create `frontend/.env.local` and set
`VITE_API_URL` to the backend API root, for example `http://localhost:5000/api`.
The backend has its own environment variables; configure them separately in
`backend/.env`.

## Automatic deployment

The GitHub Actions workflow builds `frontend/` and deploys it to GitHub Pages
whenever frontend files are pushed to `main`. It can also be started manually
from the Actions tab. In the repository settings, configure Pages to use
**GitHub Actions** as its build and deployment source.

To enable the deployed admin panel, add the backend API root as a repository
Actions variable named `VITE_API_URL`. The public portfolio build and display
do not require this variable.
