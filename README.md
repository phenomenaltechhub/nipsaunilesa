This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## IndexNow

The GitHub Pages deployment validates the exported sitemap and discovers eligible URLs from the generated HTML files in `out/`. After a successful deployment, it submits those production HTTPS URLs to IndexNow in batches of at most 10,000. It also compares the previous production sitemap with the new export and includes removed sitemap URLs when that comparison succeeds. A successful IndexNow response confirms receipt only; it does not mean a URL has been indexed.

Generate a 256-bit IndexNow key locally with `npm run indexnow -- generate-key`, then add its output as the GitHub repository secret `INDEXNOW_API_KEY` (Settings > Secrets and variables > Actions). Do not commit the key. When configured, the build writes `out/<API_KEY>.txt` with the exact key as its contents; that file is included in the GitHub Pages artifact at the domain root. If the secret is not configured, website deployment continues and IndexNow notifications are skipped.

To validate a completed local export, run `npm run indexnow -- prepare --site-dir out --urls-file indexnow-urls.json --previous-sitemap-url https://nipsaunilesa.com.ng/sitemap.xml`. To submit a prepared URL list independently, set `INDEXNOW_API_KEY` in the environment and run `npm run indexnow -- submit --urls-file indexnow-urls.json`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
