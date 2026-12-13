# Dawit Mulugeta Portfolio

A React and Vite portfolio deployed to GitHub Pages.

## Live site

https://dawitmulugeta23.github.io/Portifolio/

## Static site

The portfolio is a fully static site. All content (projects, skills,
certifications, experience, and interests) is bundled from
`frontend/src/data.js`, and the contact form opens the visitor's email app with
the message pre-filled — no backend, API, or database is required.

To change content, edit `frontend/src/data.js` (or the relevant component in
`frontend/src/components/dashboard/`) and push the change to `main`.

## Local development

```bash
cd frontend
npm ci
npm run dev
```

## Automatic deployment

The GitHub Actions workflow builds `frontend/` and deploys it to GitHub Pages
whenever frontend files are pushed to `main`. It can also be started manually
from the Actions tab. In the repository settings, configure Pages to use
**GitHub Actions** as its build and deployment source.
