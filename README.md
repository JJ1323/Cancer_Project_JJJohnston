# Cancer Care Toolkit

A shareable patient education website built for GitHub Pages. It includes appointment preparation, a searchable directory of cancer type resources, established general support links, and a symptom note saved in the visitor's browser.

## Run it locally

Serve this folder so the directory can load its JSON data:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000.

## Publish and share

The repository includes a GitHub Actions workflow for GitHub Pages. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. After the workflow completes, the site will be available at:

https://jj1323.github.io/Cancer_Project_JJJohnston/

The site is static and has no sign-in or server. The checklist and symptom note stay in each visitor's browser and do not sync or transmit.

## Cancer resource directory

The searchable directory is based on the supplied `Cancer Types.xlsx` workbook and includes 190 cancer type categories and 385 organization links. The source data is in [resources.json](resources.json). Organization links are presented as listed in the workbook; users should confirm information with their care team.

This project shares general education and preparation information. It does not provide medical advice or replace a care team's guidance.
