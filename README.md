# Cancer Care Toolkit

A patient education website for appointment preparation and cancer resources, with a patient portal prototype for provider appointments, medication records, test results, and symptom tracking.

## Run locally

Serve this folder so its JSON directory data can load:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000.

## SMART on FHIR provider sign-in

The portal uses the SMART on FHIR JavaScript client and SMART App Launch authorization. In **Sign in & providers**, enter a provider's FHIR base URL, a client ID registered for the deployed site, and an optional display name. The app requests a patient-context launch and read access to Patient, Appointment, MedicationRequest, Observation, and DiagnosticReport resources. A provider must support these resources and approve the application. Register the deployed URL as the app's redirect URI with each provider.

Each connected provider is queried for up to 100 records per resource. Appointments and medication requests are combined with results from providers connected in the same browser tab. The SMART authorization is provider-mediated; this static website does not create a separate username or password account. Patient identity and record matching across organizations must be confirmed by the patient.

## Prototype and privacy limits

This is a browser-only prototype, not a production patient portal. Symptom notes are stored in browser local storage. Clinical records fetched from providers are temporarily cached in session storage to survive the provider authorization redirect and combine multiple provider records in the current tab; use **Clear this session** to remove them. Nothing syncs across devices. Do not use this prototype for real patient care or production protected health information without a security and privacy review, a suitable production architecture, and appropriate operational safeguards.

## Publish

The repository includes a GitHub Actions workflow for GitHub Pages. Set **Pages → Build and deployment → Source** to **GitHub Actions**. The site is available at:

https://jj1323.github.io/Cancer_Project_JJJohnston/

## Cancer resource directory

The searchable directory is based on the supplied workbook and includes 190 cancer type categories and 385 organization links. Data is in [resources.json](resources.json). Confirm information with your care team.

The project shares general education and does not provide medical advice or replace guidance from a care team.
