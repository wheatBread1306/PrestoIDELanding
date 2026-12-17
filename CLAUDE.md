# PrestoIDELanding

PrestoIDE のランディングページ。1 ページ、英語が `/`、日本語が `/ja/`。文章は `src/lib/content.ts`。

本体は隣の `../PrestoIDE`。製品の説明は `../PrestoIDE/README.md`（日本語版 `README.ja.md`）、画像は `../PrestoIDE/docs/images`。

## 技術

- SvelteKit（Svelte 5 runes、TypeScript）、`@sveltejs/adapter-static` で全ページを事前生成
- パッケージマネージャーは npm
- Astro と three は使ってよいが、必要性があると判断してから導入する

## コマンド

- `npm run dev` / `npm run build` / `npm run preview`
- 変更後は `npm run check` と `npm run lint` を通す

## スクリーンショット

- `python scripts/screenshots/shoot.py --lang en|ja [場面名]` で撮り直す。PNG の原本は `screenshots/<言語>/`、配信用の WebP は `static/screenshots/<言語>/`（`optimize.py` が作る。手で編集しない）
- インストール済みの PrestoIDE を分離した設定で起動する。隣の `../PrestoIDE/tests/gui/guilib.py` を使う

## 配信

- Cloudflare Workers の静的アセット配信（`wrangler.jsonc`）。Worker のコードはない
- GitHub の `main` に push すると Cloudflare がビルドして公開する（ビルド `npm run build`、デプロイ `npx wrangler deploy`）。手元の確認は `npm run preview:cf`
- ヘッダーは `static/_headers`、404 は `static/404.html`
- 公開先は https://prestoide.wheatbread.dev （ドメインは `wrangler.jsonc`、`Landing.svelte`、`robots.txt`、`sitemap.xml` にある）
