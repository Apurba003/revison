# Recall study guides

A lightweight, static study-guide builder. Choose a subject and topic, add your own lesson notes, and create a visual review guide with memory prompts and a downloadable PDF. Everything runs in the browser; no account or API key is needed.

## Run locally

Open `index.html` in a modern browser. To run the focused generator tests, use Node.js 20 or newer:

```sh
node --test tests/app.test.mjs
```

## Source and privacy

The YouTube URL is included as a clickable reference only. The site does not fetch or transcribe video content; generated guidance comes from the selected subject, topic, and any notes you enter. Notes stay in the current browser session and are not uploaded.

This static site does not use a paid AI provider or promise unlimited AI generation. Never add API keys to client-side code. The GitHub Actions workflow runs the generator tests and publishes the static files to GitHub Pages on pushes to `main` or `apurba003-study-guide-pdf-generator`, once Pages is configured to use GitHub Actions.