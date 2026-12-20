# EchoLab — Smart Acoustic Material Testing Dashboard

A responsive educational dashboard for recording sound-level measurements and comparing material performance.

## Features
- Add material tests with frequency, reference sound level, and measured sound level.
- Estimate a comparative absorption value from the sound-level difference.
- View totals, average estimate, and the highest recorded result.
- Search and delete measurements.
- Export measurements as CSV.
- Persist data in browser `localStorage`.

## Tech stack
- React 18
- Vite
- Lucide React icons
- CSS (responsive layout; no backend required)

## Requirements
- Node.js 18.18+ (Node.js 20+ recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite.

## Production build
```bash
npm run build
npm run preview
```

## Environment variables
Copy `.env.example` to `.env.local` if you want to set the optional display name:
```bash
cp .env.example .env.local
```
`VITE_APP_NAME` is optional. Do not put private keys or tokens in variables prefixed with `VITE_`, because Vite exposes them to browser code.

## Calculation note
The dashboard computes an educational comparison estimate:

`1 − 10^((measured dB − reference dB) / 10)`

This is based on the sound-intensity ratio implied by a decibel difference. It is **not** a standardized laboratory sound absorption coefficient. Real material testing requires a controlled setup, calibrated instruments, and an appropriate test method.

## Data and privacy
Measurements are saved in the current browser's local storage. They are not uploaded to a server and will not automatically sync between devices. Export a CSV to keep a separate copy.

## GitHub publishing
Initialize and commit locally:
```bash
git init
git branch -M main
git add .
git status
git commit -m "Initial commit: EchoLab acoustic testing dashboard"
```
Create a public repository on GitHub, then add its HTTPS URL and push:
```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```
Authenticate using GitHub's secure sign-in or credential manager. Never paste a personal access token into source files, commit it, or leave it in the remote URL.
