# Orbit Beta Test

Self-directed user test script with Formspree response collection.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run locally:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and click **Add New Project**
3. Import your GitHub repo — Vercel auto-detects Vite, no config needed
4. Click **Deploy**
5. Your test is live at `your-project.vercel.app`

## Formspree setup

On first load, the app shows a setup screen. Enter your Formspree form ID
(from formspree.io/dashboard) and responses will be emailed to you on every submission.
