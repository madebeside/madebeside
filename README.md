# Made Beside website

The public release in `public-site/` serves [madebeside.com](https://madebeside.com). Its HTML, fonts, photos, films, hashed CSS and JavaScript are a matched export. Replace the whole folder when updating the export. Keep private project files and review copies out of the public repo.

## Run locally

Use Node.js 24 or newer. The release build and tests require only Node.

```sh
npm test
npm run dev
```

The preview runs at http://127.0.0.1:4188 with local SQLite and storage. `npm run build` builds without testing. Older designs remain in the repository for reference. Their checks are available as `npm run test:legacy` with their original dependencies.

## Production

The Cloudflare Workers build for `madebeside` deploys the Worker entry point and assets configured by `wrangler.jsonc`. Check the Workers Builds result for the main commit and verify the custom domain after publishing.

- `scripts/build.mjs` packages the public export and the existing owner dashboard files. Only public paths in the manifest are served as static pages and media.
- `worker/release.js` applies the export's headers and redirects, serves the custom 404 and streams films from 4 MiB parts using byte ranges. Git keeps the original MP4 files intact.
- `/studio/` is the public About page. `/owner/` and the existing portfolio and inquiry APIs retain their original access checks. Preserve the existing database, storage, authentication and email configuration. Keep credentials out of Git.
- Public portfolio pages use the approved export. Dashboard edits do not rewrite these pages. The contact and newsletter controls compose email drafts. Visitors send them in their own mail app.

To roll back, restore the previous successful Worker deployment or revert the release commit and check the resulting build.
