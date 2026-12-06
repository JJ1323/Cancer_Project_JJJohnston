# Cancer Care Toolkit

A patient education website for appointment preparation and cancer resources, with a patient portal prototype for provider appointments, medication records, test results, and symptom tracking.

The billing tracker lets patients manually record bills, insurance payments, due dates, payment history, and balances, with overdue filters and CSV export. Billing entries stay in browser local storage on the current device; they are not imported from providers or insurers and are not included in QR record shares.

The medication tracker lets patients mark a prescription as reviewed and stores the verification timestamp on this device. A medication with a changed name, dose, route, or status needs a new verification. This is the patient's review record, not a clinician medication reconciliation.

The reusable patient intake form can prefill blank demographic and insurance fields from connected Patient and Coverage resources. It includes contact and emergency-contact details, health history, and primary and secondary insurance. Patients can save it locally, print or save it as a PDF, or download a FHIR Bundle JSON. When saved, it is included with QuestionnaireResponse and Coverage resources in a provider's one-time QR share. The form is patient-entered and should be reviewed before each share; each clinic may require additional or different paperwork.

## Run locally

Serve this folder so its JSON directory data can load:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000.

## SMART on FHIR provider sign-in

The portal uses the SMART on FHIR JavaScript client and SMART App Launch authorization. In **Sign in & providers**, enter a provider's FHIR base URL, a client ID registered for the deployed site, and an optional display name. The app requests a patient-context launch and read access to Patient, Appointment, MedicationRequest, Observation, DiagnosticReport, Coverage, AllergyIntolerance, Condition, and Procedure resources. A provider must support these resources and approve the application. Register the deployed URL as the app's redirect URI with each provider.

Each connected provider is queried for up to 100 records per resource. Appointments and medication requests are combined with results from providers connected in the same browser tab. The SMART authorization is provider-mediated; this static website does not create a separate username or password account. Patient identity and record matching across organizations must be confirmed by the patient.

## Secure one-time QR sharing

The **Share records** page creates an encrypted FHIR Bundle and a one-time QR link for a chosen provider. The browser encrypts connected Patient and Coverage records, available appointments, medication requests, observations, diagnostic reports, locally saved symptom entries, medication verification timestamps, and a saved intake questionnaire with AES-GCM. The decryption key stays in the URL fragment; only ciphertext is sent to the share service. The link can be opened once and expires after 10 minutes. The provider's browser decrypts the bundle and can download its FHIR JSON; it does not automatically write records into the provider's EHR. Anyone with the QR can access the share before it is opened, so show it directly to the intended provider.

The sharing service is a Cloudflare Worker backed by a SQLite Durable Object. To deploy it, follow [share-worker/README.md](share-worker/README.md), then enter the deployed Worker URL in the portal's **Secure share service URL** field. GitHub Pages does not provide an API runtime, so this separate deployment is required for sharing. The worker's `ALLOWED_ORIGIN` must match the portal's origin.

## Prototype and privacy limits

This is a patient portal prototype, not a production clinical system. Symptom notes are stored in browser local storage. Clinical records fetched from providers are temporarily cached in session storage to survive the provider authorization redirect and combine multiple provider records in the current tab; use **Clear this session** to remove them. Nothing syncs across devices. End-to-end encryption and link expiry do not replace an organizational security and privacy review or operational safeguards. Do not use real patient information until the hosting arrangement and the complete sharing workflow have been reviewed and approved by the responsible organization.

## Publish

The repository includes a GitHub Actions workflow for GitHub Pages. Set **Pages → Build and deployment → Source** to **GitHub Actions**. The site is available at:

https://jj1323.github.io/Cancer_Project_JJJohnston/

## Cancer resource directory

The searchable directory is based on the supplied workbook and includes 190 cancer type categories and 385 organization links. Data is in [resources.json](resources.json). Confirm information with your care team.

The project shares general education and does not provide medical advice or replace guidance from a care team.
