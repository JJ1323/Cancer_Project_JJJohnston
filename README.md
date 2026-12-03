# Cancer Care Toolkit

A small, shareable patient education website built for GitHub Pages. It includes an appointment preparation checklist, links to established cancer information and support organizations, and a private symptom note stored in the visitor's browser.

## Run it

Open `index.html` in a browser, or serve this folder locally:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000.

## Publish and share

The repository includes a GitHub Actions workflow for GitHub Pages. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. After the workflow completes, the site will be available at:

https://jj1323.github.io/Cancer_Project_JJJohnston/

The site is static and has no sign-in or server. Checklist and symptom note data stay in the visitor's own browser and do not sync or transmit.

## About the resource directory

The original notebooks refer to an uploaded Excel workbook that is not included in this repository. The website therefore provides a starter set of national resources, not the notebook's full diagnosis-specific directory. Add the source workbook and verify its contents before presenting a complete directory.

This project shares general education and preparation information. It does not provide medical advice or replace a care team's guidance.
