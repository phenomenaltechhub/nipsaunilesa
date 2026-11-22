This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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

## Campus Navigator approved Editorial data — Stage 1

The Navigator consumes validated static data from `public/campus-navigator/data/locations.v1.json`. No verified campus positions were provided; the current approved feed is empty and the existing candidate directory is preserved. See [setup and approved-data import](docs/campus/STAGE_1_HANDOFF.md), [shared data contract](docs/campus/DATA_FORMAT.md) and [retained Stage 2 scope](docs/campus/STAGE_2.md). `npm run test:campus` checks the new data boundary/importer, and `npm run preview:static` serves an existing build locally on port 4174. No backend, push or deployment is enabled by these commands.

## Editorial / PHARMAIDEIA integration

See [verified integration matrix and setup](docs/integration-review.md). Validated structured page data is prepared through `scripts/import-editorial-pages.mjs`; the public build generates M9-compatible `pharmaideia-content.json` from actual static pages. `Tour` and the honest PHARMAIDEIA portal entry are included. No production changes are authorized by these commands.
