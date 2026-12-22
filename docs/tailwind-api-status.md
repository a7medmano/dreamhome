# dreamhome: Tailwind + Sass + .NET API — progress

Branch `feat/tailwind-sass-api` is pushed to GitHub. Vercel preview deployed (built output upload).

## Done
- Tailwind v4 utilities-only (no preflight) + Sass tokens (`src/styles/_tokens.scss`) + cascade layers.
- All 8 units converted to utilities: app shell, home, properties, detail, favourites, compare, about, 404.
  No `styles: []` left in any component.
- Verified with /workspace/harness (screenshots + per-element geometry/computed-style fingerprint, 1440 + 390).

## Authoritative result (shots/base-final vs shots/after-final)
| page | geom | pixel |
|---|---|---|
| home | 0 | 0.00% |
| properties | 0 | 0.00% |
| detail | 0 | 0.00% |
| favourites | 0 | 0.02% (1px antialias ring on the round heart button) |
| 404 | 0 | 0.00% |
| about | 1 | 0.04% (one small block) |
| compare | 90 | page 1px shorter; table row rounding |

Mobile: properties 1px shorter with 307 geom diffs (desktop is exact), compare 1px, about 1 geom.

## Open items before asking for approval
1. compare: 1px row-height rounding (both viewports).
2. properties at 390px: 1px + geometry cascade (desktop is pixel-exact, so it is one mobile-only rule).
3. about: 1 geometry diff (the sticky aside offset).
4. notfound-mobile capture is flaky (last page, detached frame) - rerun that page alone.

## Next: the .NET API
- `api/` folder in the repo: ASP.NET Core + EF Core + SQLite (Postgres on Render), seed from `public/data/*.json`
  (60 listings, 6 agents, credits), endpoints `/api/listings`, `/api/listings/{id}`, `/api/agents`, `/api/credits`.
- Point `src/app/core/api.ts` at it, drop the `/data/*.json` fetches, keep the same interfaces.
- Deploy API to Render (vault: "Render (ahmedmanomano134@gmail.com)"), then redeploy the Vercel preview.

## Environment notes
- .NET SDK 9 at /workspace/.dotnet/dotnet (installed in an earlier run; may need reinstalling after a rebuild).
- Vercel: project `dreamhome-ahmed` prj_nSIugAYIWzHqupA5iHxnyf3RVgN5, org team_rf7hB92Dkry62aSuOZDTqLeo.
  Not GitHub-linked, so a push does not create a preview: deploy the built output.
  CLI at /workspace/cli/node_modules/.bin/vercel (installed locally; `npm i -g` is blocked).
  Deploy: build dist, copy to /workspace/vout/.vercel/output/static, config.json routes
  [{handle:filesystem},{src:/(.*),dest:/index.csr.html}], then `vercel deploy --prebuilt --yes --token=$VT`.
  Vercel Authentication (deployment protection) was ON and is now off for this project so the preview is open.
- GitHub push: `git push "https://${TOKEN}@github.com/a7medmano/dreamhome.git" branch:branch`
  (remote URL is managed by setup and cannot be changed). Token via
  `tools vault write-file --key password --name "GitHub token classic (a7medmano) - Classic token, repo scope"`.
- NEVER merge to main or deploy to production without the user's approval.
