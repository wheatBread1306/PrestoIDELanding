# PrestoIDE Landing Page

The website for [PrestoIDE](https://github.com/wheatBread1306/PrestoIDE), a small, fast Windows IDE built directly on Win32.

Live at <https://prestoide.wheatbread.dev> (English) and <https://prestoide.wheatbread.dev/ja/> (Japanese).

## Stack

- SvelteKit (Svelte 5, TypeScript), fully prerendered with `adapter-static`
- Cloudflare Workers static assets
- npm, Node.js 24

## Development

```sh
npm install
npm run dev
```

| Command              | Description                           |
| -------------------- | ------------------------------------- |
| `npm run build`      | Build the site into `build/`          |
| `npm run check`      | Type-check the project                |
| `npm run lint`       | Run Prettier and ESLint               |
| `npm run format`     | Format with Prettier                  |
| `npm run preview:cf` | Build and serve locally with Wrangler |
| `npm run deploy`     | Build and deploy from your machine    |

Pushing to `main` builds and deploys the site through Cloudflare Workers Builds.

## Editing the text

All copy for both languages is in [`src/lib/content.ts`](src/lib/content.ts).

Japanese headings and lead paragraphs only wrap between phrases. When you change one, keep `<wbr>` at each phrase boundary and `&nbsp;` between a Latin word and the particle that follows it. These strings are inserted as HTML, so never put external input in them.

## Screenshots

The screenshot scripts need Windows, Python with Pillow, an installed copy of PrestoIDE, and the PrestoIDE repository checked out next to this one.

```sh
python scripts/screenshots/shoot.py --lang en
python scripts/screenshots/shoot.py --lang ja
```

Original PNGs are written to `screenshots/`. The WebP files and social images under `static/` are generated from them, so don't edit those by hand. To regenerate them without taking new screenshots, run `python scripts/screenshots/optimize.py`.

## License

[MIT License](LICENSE)
