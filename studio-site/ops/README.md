# MadeBeside site operations

## Website

Use Node 24 and npm 11. Run `node ops/check-release.mjs`, `npm ci`, then `npm run check:security` before publishing. Use `npm run check:security` as the Pages build command and `dist/` as its output directory. This runs the advisory and registry-signature checks, server input tests, build and release scan. A registry outage fails the check. The local `npm run build` also scans application source and release text and checks the publish tree for private filenames. Media metadata needs separate review.

## Security boundaries

The portfolio, films and contact links are public. The only inbound application endpoint accepts anonymous, untrusted error categories. Its Origin check limits browser submissions. An event report grants no permissions and never triggers a business action.

When adding a private or paid feature, keep its data outside `public/` and `dist/`. Authenticate each request on the server, check current entitlements and resource ownership, and test logged-out, expired, and cross-account access before shipping. Use Cloudflare Worker secret bindings for credentials, or untracked server-only environment files in local development. Vite's user-defined client environment exports are disabled.

Direct packages are listed with their reviewed upstream repositories in `ops/trusted-packages.json`. Verify the exact npm package name through its upstream project and review its maintenance and changes before adding it. Use the official registry, commit the lockfile, and keep install hooks disabled unless a specific hook has been reviewed. Package signatures attest to registry origin. Review application and dependency changes as well.

## Uptime and errors

`npm run check:uptime` follows the redirect from www.madebeside.com and checks the final HTTP status, HTML content type and MadeBeside title. The timeout is ten seconds. To check another release, pass its full URL after `--`.

`ops/cloudflare/wrangler.jsonc` configures a separate Cloudflare Worker. Its five-minute cron runs the same uptime check. A failed check writes an `uptime-failure` log and fails the invocation. Set the notification destination in the owning Cloudflare account before relying on alerts. The HTTP routes cover only `/_site/error` on the studio’s two hostnames.

The browser reports fixed error categories once per page visit. The endpoint accepts at most 64 bytes per report. The configured Cloudflare rate limit is five reports per minute per IP in each Cloudflare location. Blocked requests get HTTP 429 and a retry interval. These limits apply to error reports. The Worker collects no free-text error messages or stacks from visitors.

Run `node --test ops/test-health.mjs ops/test-security.mjs` to exercise the probe and collector. Use `npx wrangler@4.172.1 deploy --dry-run --config ops/cloudflare/wrangler.jsonc` to validate the bundle. Activating it requires the studio’s authenticated Cloudflare zone. Confirm the rate-limit namespace ID is available there. Review the zone’s monitoring and Worker billing settings when choosing a monetary cap.

## Restore a release

With Python 3.11 or later, run `python ops/test-release-restore.py dist path/to/new-release.zip` after building. The destination directory must exist. The command creates a new archive, extracts it into a temporary directory, compares the SHA-256 digest of every file, and serves the restored homepage, favicon and 404 document over loopback. The archive contains the publishable site. Source files and Cloudflare account settings require separate backups.
