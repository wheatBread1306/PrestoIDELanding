<script lang="ts">
	import { resolve } from '$app/paths';
	import icon from './assets/favicon.svg';
	import { content, unbroken, type Lang } from './content';
	import FeatureSection from './FeatureSection.svelte';
	import Screenshot from './Screenshot.svelte';

	const repo = 'https://github.com/wheatBread1306/PrestoIDE';
	const release = `${repo}/releases/latest`;
	const origin = 'https://prestoide.wheatbread.dev';
	const urls = { en: `${origin}/`, ja: `${origin}/ja/` };

	let { lang }: { lang: Lang } = $props();
	let t = $derived(content[lang]);
</script>

<svelte:head>
	<title>{t.title}</title>
	<meta name="description" content={t.description} />
	<link rel="canonical" href={urls[lang]} />
	<link rel="alternate" hreflang="en" href={urls.en} />
	<link rel="alternate" hreflang="ja" href={urls.ja} />
	<link rel="alternate" hreflang="x-default" href={urls.en} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="PrestoIDE" />
	<meta property="og:title" content={t.title} />
	<meta property="og:description" content={t.description} />
	<meta property="og:url" content={urls[lang]} />
	<meta property="og:locale" content={lang === 'ja' ? 'ja_JP' : 'en_US'} />
	<meta property="og:image" content="{origin}/og-{lang}.jpg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={t.hero.alt} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<a class="skip" href="#main">{t.skip}</a>

<header>
	<div class="wrap bar">
		<a class="brand" href="#main"><img src={icon} alt="" width="28" height="28" />PrestoIDE</a>
		<nav aria-label={t.navLabel}>
			<a class="wide" href="#editing">{t.nav.features}</a>
			<a class="wide" href="#install">{t.nav.install}</a>
			<a class="wide" href={repo} rel="external">GitHub</a>
			{#if lang === 'en'}
				<a href={resolve('ja/')} lang="ja" hreflang="ja" data-sveltekit-reload>日本語</a>
			{:else}
				<a href={resolve('/')} lang="en" hreflang="en" data-sveltekit-reload>English</a>
			{/if}
			<a class="button small" href={release} rel="external">{t.nav.download}</a>
		</nav>
	</div>
</header>

<main id="main" tabindex="-1">
	<div class="wrap hero">
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- content.ts の固定の文言 -->
		<h1 class="phrase">{@html unbroken(t.hero.title)}</h1>
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- content.ts の固定の文言 -->
		<p class="lead phrase">{@html unbroken(t.hero.body)}</p>
		<div class="actions">
			<a class="button" href={release} rel="external">{t.hero.download}</a>
			<a class="button ghost" href={repo} rel="external">{t.hero.source}</a>
		</div>
		<p class="note">{t.hero.note}</p>
		<Screenshot {lang} file="hero" alt={t.hero.alt} zoom={t.zoom} eager />
	</div>

	<div class="specs">
		<dl class="wrap" aria-label={t.specs}>
			{#each t.stats as stat (stat.value)}
				<div>
					<dt>{stat.label}</dt>
					<dd>{stat.value}</dd>
				</div>
			{/each}
		</dl>
	</div>

	<div class="wrap">
		{#each t.features as feature (feature.id)}
			<FeatureSection {feature} {lang} zoom={t.zoom} />
		{/each}
	</div>

	<section class="wrap block two">
		<div>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- content.ts の固定の文言 -->
			<h2 class="phrase">{@html t.cli.title}</h2>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- content.ts の固定の文言 -->
			<p class="muted phrase">{@html t.cli.body}</p>
			<dl class="commands">
				{#each t.cli.lines as [command, comment] (command)}
					<div>
						<dt><code>{command}</code></dt>
						<dd>{comment}</dd>
					</div>
				{/each}
			</dl>
		</div>
		<div>
			<h2 class="phrase">{t.keys.title}</h2>
			<table>
				<tbody>
					{#each t.keys.items as [key, action] (key)}
						<tr>
							<th scope="row"><kbd>{key}</kbd></th>
							<td>{action}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section id="install" class="wrap block install">
		<h2 class="phrase">{t.install.title}</h2>
		<ol>
			{#each t.install.steps as step (step)}
				<li>{step}</li>
			{/each}
		</ol>
		<p class="muted">{t.install.bundled}</p>
		<p class="muted">{t.install.warning}</p>
		<a class="button" href={release} rel="external">{t.hero.download}</a>
	</section>
</main>

<footer>
	<div class="wrap bar">
		<span>© 2026 wheatBread1306</span>
		<nav>
			<a href="https://wheatbread.dev/" rel="external">wheatbread.dev</a>
			<a href={repo} rel="external">GitHub</a>
			<a href={`${repo}/blob/main/LICENSE`} rel="external">MIT License</a>
		</nav>
	</div>
</footer>

<style>
	.wrap {
		max-width: 1180px;
		margin-inline: auto;
		padding-inline: 1.25rem;
	}

	.skip {
		position: absolute;
		left: 1rem;
		top: -4rem;
		z-index: 2;
		padding: 0.6rem 1rem;
		background: var(--blue);
		color: #fff;
		border-radius: 6px;
	}

	.skip:focus {
		top: 0.5rem;
	}

	main:focus {
		outline: none;
	}

	header {
		position: sticky;
		top: 0;
		z-index: 1;
		background: var(--bg);
		border-bottom: 1px solid var(--line);
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.5rem;
	}

	nav {
		display: flex;
		align-items: center;
		gap: 1.25rem;
	}

	nav a:not(.button):hover {
		text-decoration: underline;
	}

	nav a,
	.brand {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	nav a:not(.button),
	.brand {
		color: var(--text);
		text-decoration: none;
	}

	.brand {
		gap: 0.5rem;
		font-weight: 700;
	}

	.hero {
		text-align: center;
		padding-top: 4.5rem;
		padding-bottom: 4rem;
	}

	h1 {
		max-width: 22ch;
		margin: 0 auto 1.25rem;
		font-size: clamp(2.2rem, 6vw, 4.25rem);
		letter-spacing: -0.02em;
		line-height: 1.15;
	}

	.lead {
		max-width: 62ch;
		margin-inline: auto;
		color: var(--muted);
		font-size: 1.1rem;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
		margin-top: 2rem;
	}

	.note {
		color: var(--muted);
		font-size: 0.875rem;
		margin-bottom: 3rem;
	}

	.button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 48px;
		padding: 0.5rem 1.5rem;
		border-radius: 6px;
		background: var(--blue);
		color: #fff;
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
	}

	.button:hover {
		background: var(--blue-hover);
	}

	.button.ghost:hover {
		background: var(--panel);
	}

	.button.ghost {
		background: none;
		border: 1px solid var(--line-strong);
		color: var(--text);
	}

	.button.small {
		min-height: 44px;
		padding: 0.35rem 1rem;
		font-size: 0.9rem;
	}

	/* 本体のステータスバーにならった帯 */
	.specs {
		background: var(--panel);
		border-block: 1px solid var(--line);
	}

	.specs dl {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.75rem 2rem;
		margin-block: 0;
		padding-block: 1.25rem;
	}

	.specs div {
		display: flex;
		flex-direction: row-reverse;
		align-items: baseline;
		gap: 0.6rem;
	}

	.specs dd {
		margin: 0;
		font: 600 1.35rem var(--mono);
		font-variant-numeric: tabular-nums;
	}

	.specs dt {
		color: var(--muted);
		font-size: 0.9rem;
	}

	.block {
		padding-block: 6rem;
	}

	.two {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 3rem;
	}

	.muted {
		color: var(--muted);
	}

	.commands {
		margin: 0;
	}

	.commands div {
		padding-block: 0.6rem;
		border-bottom: 1px solid var(--line);
	}

	.commands code {
		font: 0.9rem var(--mono);
		white-space: pre-wrap;
	}

	.commands dd {
		margin: 0;
		color: var(--muted);
		font-size: 0.9rem;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		padding: 0.55rem 0;
		border-bottom: 1px solid var(--line);
		text-align: left;
		font-weight: 400;
	}

	kbd {
		font: 0.85rem var(--mono);
		background: var(--panel);
		border: 1px solid var(--line);
		border-bottom-width: 2px;
		border-radius: 4px;
		padding: 0.15rem 0.45rem;
	}

	.install {
		border-top: 1px solid var(--line);
		text-align: center;
	}

	.install ol {
		display: inline-block;
		text-align: left;
	}

	.install li {
		margin-block: 0.5rem;
	}

	.install .button {
		margin-top: 1rem;
	}

	footer {
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 0.9rem;
		padding-block: 1rem;
	}

	footer .bar,
	footer nav {
		flex-wrap: wrap;
	}

	@media (max-width: 860px) {
		nav a.wide {
			display: none;
		}

		.two {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 560px) {
		nav {
			gap: 0.75rem;
		}

		.specs dl {
			flex-direction: column;
		}

		.specs div {
			justify-content: space-between;
		}

		.hero {
			padding-top: 3rem;
		}

		.actions .button {
			width: 100%;
		}
	}
</style>
