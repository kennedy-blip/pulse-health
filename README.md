# Pulse-Health

A privacy-minded health record organizer built with Vue 3, Vite and plain JavaScript.

## Current build boundaries
- Manual vital entry and locally stored records.
- Demo-only sample observations are explicitly labelled.
- No Bluetooth medical sensor, Health Connect, HealthKit, clinical-grade alarm or EHR connection is claimed.
- Clinical calculations and medication interaction checks are not enabled as decision-support features until independently validated.
- Local browser storage in this starter is **not yet encrypted**. Do not enter identifiable or sensitive health information into this build.

## Development
```sh
npm install
npm run check:zero-ts
npm run build
npm run dev
```

## Android
The CI workflow creates a Capacitor Android project, builds a release APK and uploads it as a workflow artifact. The resulting unsigned APK is for testing; production distribution requires a properly signed release.

## Disclaimer
For personal organization and educational visualization only. Not a medical device, diagnosis, treatment recommendation, emergency service or substitute for a qualified healthcare professional.
