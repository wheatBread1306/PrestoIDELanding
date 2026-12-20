<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Lang } from '../content';
	import SiteFooter from '../SiteFooter.svelte';
	import SiteHeader from '../SiteHeader.svelte';
	import type { Heading, NavSection } from './docs';

	interface Data {
		lang: Lang;
		slug: string;
		title: string;
		description: string;
		html: string;
		headings: Heading[];
		nav: NavSection[];
		otherSlug: string | null;
	}

	const origin = 'https://prestoide.wheatbread.dev';
	const ui = {
		en: {
			skip: 'Skip to the content',
			docs: 'Docs',
			onPage: 'On this page',
			menu: 'Menu',
			home: 'Home'
		},
		ja: {
			skip: '本文へ移動',
			docs: 'ドキュメント',
			onPage: 'このページの内容',
			menu: 'メニュー',
			home: 'ホーム'
		}
	};

	let { data }: { data: Data } = $props();
	let t = $derived(ui[data.lang]);

	/** canonical / hreflang 用の絶対 URL。resolve() は相対パスを返すので使えない */
	function absolute(lang: Lang, slug: string): string {
		return `${origin}${lang === 'en' ? '' : '/ja'}/docs/${slug === '' ? '' : `${slug}/`}`;
	}

	let self = $derived(absolute(data.lang, data.slug));
	let alt = $derived(
		data.otherSlug === null ? null : absolute(data.lang === 'en' ? 'ja' : 'en', data.otherSlug)
	);
</script>

<svelte:head>
	<title>{data.slug === '' ? data.title : `${data.title} | PrestoIDE`}</title>
	<meta name="description" content={data.description} />
	<link rel="canonical" href={self} />
	{#if alt}
		<link rel="alternate" hreflang={data.lang} href={self} />
		<link rel="alternate" hreflang={data.lang === 'en' ? 'ja' : 'en'} href={alt} />
		<link rel="alternate" hreflang="x-default" href={data.lang === 'en' ? self : alt} />
	{/if}
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="PrestoIDE" />
	<meta property="og:title" content={data.title} />
	<meta property="og:description" content={data.description} />
	<meta property="og:url" content={self} />
	<meta property="og:image" content="{origin}/og-{data.lang}.jpg" />
</svelte:head>

<a class="skip" href="#doc">{t.skip}</a>

<SiteHeader lang={data.lang} current="docs" otherSlug={data.otherSlug} />

<div class="wrap layout">
	<aside>
		<details class="menu" open>
			<summary>{t.menu}</summary>
			<nav aria-label={t.menu}>
				{#each data.nav as section (section.id)}
					<h2>{section.title}</h2>
					<ul>
						{#each section.pages as p (p.slug)}
							<li>
								<a
									href={data.lang === 'en'
										? resolve('/docs/[...slug]', { slug: p.slug })
										: resolve('/ja/docs/[...slug]', { slug: p.slug })}
									aria-current={p.slug === data.slug ? 'page' : undefined}
								>
									{p.title}
								</a>
							</li>
						{/each}
					</ul>
				{/each}
			</nav>
		</details>
	</aside>

	<main id="doc" tabindex="-1">
		<article class="prose">
			<h1>{data.title}</h1>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- src/content/docs の固定の文書 -->
			{@html data.html}
		</article>
	</main>

	<aside class="toc">
		{#if data.headings.length > 1}
			<h2>{t.onPage}</h2>
			<ul>
				{#each data.headings as h (h.id)}
					<li><a href="#{h.id}">{h.text}</a></li>
				{/each}
			</ul>
		{/if}
	</aside>
</div>

<SiteFooter />

<style>
	.skip {
		position: absolute;
		left: 1rem;
		top: -4rem;
		z-index: 3;
		padding: 0.6rem 1rem;
		background: var(--blue);
		color: #fff;
		border-radius: 6px;
	}

	.skip:focus {
		top: 0.5rem;
	}

	.layout {
		display: grid;
		grid-template-columns: 14rem minmax(0, 1fr) 11rem;
		gap: 2rem;
		padding-block: 2rem 5rem;
	}

	aside {
		font-size: 0.9rem;
	}

	aside h2 {
		margin: 1.5rem 0 0.4rem;
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--muted);
	}

	aside ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	aside a {
		display: block;
		padding: 0.3rem 0.6rem;
		border-radius: 6px;
		color: var(--text);
		text-decoration: none;
	}

	aside a:hover {
		background: var(--panel);
	}

	aside a[aria-current='page'] {
		background: var(--panel);
		color: var(--blue-light);
		font-weight: 600;
	}

	.menu summary {
		display: none;
	}

	.menu nav h2:first-child {
		margin-top: 0;
	}

	.toc {
		position: sticky;
		top: 5rem;
		align-self: start;
	}

	.toc h2 {
		margin-top: 0;
	}

	.toc a {
		color: var(--muted);
		padding-block: 0.2rem;
	}

	main:focus {
		outline: none;
	}

	.prose {
		max-width: 46rem;
		word-break: keep-all;
		overflow-wrap: break-word;
	}

	.prose :global(h1) {
		margin: 0 0 1.5rem;
		font-size: clamp(1.9rem, 4vw, 2.6rem);
		line-height: 1.2;
		letter-spacing: -0.01em;
	}

	.prose :global(h2) {
		margin: 3rem 0 0.75rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--line);
		font-size: 1.6rem;
	}

	.prose :global(h3) {
		margin: 2rem 0 0.5rem;
		font-size: 1.2rem;
	}

	.prose :global(h4) {
		margin: 1.5rem 0 0.4rem;
		font-size: 1.05rem;
	}

	.prose :global(p),
	.prose :global(li) {
		line-height: 1.8;
	}

	.prose :global(code) {
		padding: 0.1em 0.35em;
		border-radius: 4px;
		background: var(--panel);
		font-family: var(--mono);
		font-size: 0.88em;
		word-break: break-word;
	}

	.prose :global(pre) {
		overflow-x: auto;
		padding: 1rem 1.1rem;
		border: 1px solid var(--line);
		border-radius: 8px;
		background: var(--panel);
		line-height: 1.55;
		tab-size: 2;
	}

	.prose :global(pre code) {
		padding: 0;
		background: none;
		font-size: 0.85rem;
		word-break: normal;
	}

	.prose :global(table) {
		display: block;
		overflow-x: auto;
		border-collapse: collapse;
		margin: 1rem 0;
	}

	.prose :global(th),
	.prose :global(td) {
		padding: 0.5rem 0.9rem;
		border: 1px solid var(--line);
		text-align: left;
	}

	.prose :global(th) {
		background: var(--panel);
	}

	.prose :global(img) {
		max-width: 100%;
		height: auto;
		border: 1px solid var(--line);
		border-radius: 8px;
	}

	.prose :global(blockquote) {
		margin: 1rem 0;
		padding: 0.1rem 1rem;
		border-left: 3px solid var(--blue);
		color: var(--muted);
	}

	@media (max-width: 1080px) {
		.layout {
			grid-template-columns: 14rem minmax(0, 1fr);
		}

		.toc {
			display: none;
		}
	}

	@media (max-width: 760px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
			padding-top: 1rem;
		}

		.menu summary {
			display: block;
			padding: 0.6rem 0.8rem;
			border: 1px solid var(--line);
			border-radius: 6px;
			cursor: pointer;
		}

		.menu[open] summary {
			margin-bottom: 0.75rem;
		}
	}
</style>
