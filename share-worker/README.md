# One-time encrypted record sharing

This Cloudflare Worker is the short-lived storage service for the patient portal's QR share links. It stores only AES-GCM ciphertext, consumes each record on the first retrieval, and deletes unclaimed shares after 10 minutes.

## Deploy

1. Install Node.js and npm, then from this directory run `npx wrangler login`.
2. Confirm `ALLOWED_ORIGIN` in `wrangler.jsonc` matches the exact origin serving the portal (`https://jj1323.github.io` for the project Pages site; the path is not part of an origin).
3. Run `npx wrangler deploy` and copy the resulting `https://…workers.dev` URL.
4. Open **Share records** in the portal and enter that HTTPS URL in **Secure share service URL**.

Wrangler provisions the SQLite-backed Durable Object and rate limiter declared in the config. Local preview can use `npx wrangler dev --var ALLOWED_ORIGIN:http://localhost:8000` while the portal is served locally on that origin.

## Data flow

The browser builds a FHIR `Bundle` containing the connected Patient profile, appointments, medication requests, observations and diagnostic reports, plus symptom tracker entries converted to patient-reported Observations. It encrypts the bundle with a fresh 256-bit AES-GCM key. Only the IV and ciphertext reach this Worker. The QR points to the portal with the random retrieval ID and puts the decryption key in the URL fragment; browsers do not send URL fragments to the server.

The QR link is a bearer credential: anyone who gets a copy can retrieve and decrypt the data before the first successful open. Show it directly to the intended provider. A successful retrieval consumes the share, and an alarm deletes unclaimed ciphertext after 10 minutes. The receiving page decrypts in the browser and offers the FHIR Bundle JSON for download. It does not automatically write records into the provider's EHR.

This implementation is a prototype. Before using real patient data, complete an organizational security and privacy review, assess the hosting and operational arrangements, configure account controls and monitoring, and validate the recipient's record import process. End-to-end encryption does not replace those controls.
