# PsyDev

Psychology Development: a personal study and practice notebook. **Study** brings together the Ten Worlds and the stages of ego development; **Practice** has the Process and Grow doors, with Grow's three tabs (Ripen the stage, See the frame, Step forward), the turn illustrations and the gold-leaf (Kinpaku) look.

This repository is the standalone Next.js version of the PsyDev page that was first built as a claude.ai artifact.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
```

Node 20.9 or newer.

## How it is put together

`index.html` at the top of the repository is the source of truth: the single-file PsyDev page, with its styles, fonts, content and scripts all inline, exactly as it runs on its own. To change the app, replace `index.html` (and `manifest.json`, if it changed) and push to `main`. Vercel rebuilds and the live site updates.

Before every `npm run dev` and `npm run build`, `scripts/sync-from-html.mjs` splits `index.html` into files Next.js serves. Those files are generated, so they are not committed:

| Path | What it is |
| --- | --- |
| `app/globals.css` | Every `<style>` block, with the fonts as files |
| `public/fonts/` | Public Sans and Shippori Mincho |
| `public/data/content.<hash>.json` | All of PsyDev's text: terms, stages, practices, captions |
| `public/js/<name>.<hash>.js` | Each script, in page order: state, drawings, screens, then add-ons such as the UX layer |
| `public/manifest.json` | From `manifest.json`, with `start_url` set to `/` |
| `generated/sources.json` | The file names above, for the page to load |

Each generated file name carries a hash of its contents, so browsers never keep an old copy after an update. Pictures work the same way: the page's `img/...` references are pointed at `/img-v/<version>/...`, where the version is a hash of everything in `public/img`, and `next.config.ts` maps that back to `public/img`. Adding or changing any picture gives every picture a new address.

The rest is the Next.js shell:

| Path | What it is |
| --- | --- |
| `app/layout.tsx` | Page shell, title, viewport and manifest link |
| `app/page.tsx` | The one page |
| `components/PsyDevApp.tsx` | Mounts the app: loads the content, then the scripts in order |
| `public/img/` | The 506 illustrations (`.webp`) |

The app logic is kept as the original plain browser scripts rather than rewritten, so every screen, drawing and interaction behaves exactly as it does in the single page. React renders the page shell once and the scripts own everything inside `#app`.

## Pictures

`scripts/image-manifest.tsv` lists every picture the app uses, with its original checksum. After adding pictures to `public/img/`, check them with:

```bash
npm run check-images
```

## Saving

Entries are saved in the browser's `localStorage` (keys starting `psydev:`), on each device separately. Nothing is sent to a server. Use the app's backup option to export a copy.

## Differences from the claude.ai version

- **Backup file.** Inside claude.ai the backup used Claude's download feature. Here it uses an ordinary browser download, which the original code already falls back to, with copy-to-clipboard as before.
- **Saving.** Same `localStorage` keys. Notes saved inside claude.ai stay there; move them over with the app's export and import.

Everything else (screen wake lock during the chant timer, the tone, the drawings) uses standard browser features and works the same.

## Deploying on Vercel

No configuration is needed. Import the repository in Vercel and it detects Next.js.

- Framework preset: Next.js
- Build command: `npm run build` (default; it runs the sync first)
- Output: default (`.next`)
- Install command: `npm install` (default)
- Environment variables: none
