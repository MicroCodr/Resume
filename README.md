# Ayush Singh portfolio

A single-page Vite portfolio with an interactive project web, experience tabs, and an F-15 illustration.

## Local development

Use Node.js 24 and run these commands from the repository root.

```sh
npm ci
npm run dev
```

Run `npm run build` to generate `dist/`. Run `npm run preview` to check the production build locally.

## Vercel deployment

Commit and push the site to `MicroCodr/Resume`, then import the repository in Vercel. Set the project root to the repository root and select Node.js 24. The project uses Vite, `npm run build`, and the `dist` output directory. It requires no environment variables or backend. After the first deployment, check the project web, Experience tabs, and contact link on the deployed URL.

Update the experience, education, and contact information in `index.html`. Projects and their details are in `src/main.js`.
