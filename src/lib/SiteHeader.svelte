<script lang="ts">
	import { resolve } from '$app/paths';
	import icon from './assets/favicon.svg';
	import { content, type Lang } from './content';

	const repo = 'https://github.com/wheatBread1306/PrestoIDE';

	interface Props {
		lang: Lang;
		current: 'landing' | 'docs';
		/** docs のとき、もう一方の言語での同じページの slug。なければ docs のトップへ */
		otherSlug?: string | null;
	}

	let { lang, current, otherSlug = null }: Props = $props();
	let t = $derived(content[lang]);
	let home = $derived(lang === 'en' ? resolve('/') : resolve('/ja'));
	// ランディング上ではページ内のアンカー、docs ではランディングのアンカーへ
	let featuresHref = $derived(
		current === 'landing'
			? '#editing'
			: lang === 'en'
				? resolve('/#editing')
				: resolve('/ja#editing')
	);
	let installHref = $derived(
		current === 'landing'
			? '#install'
			: lang === 'en'
				? resolve('/#install')
				: resolve('/ja#install')
	);
	let switchHref = $derived(
		current === 'landing'
			? lang === 'en'
				? resolve('/ja')
				: resolve('/')
			: lang === 'en'
				? resolve('/ja/docs/[...slug]', { slug: otherSlug ?? '' })
				: resolve('/docs/[...slug]', { slug: otherSlug ?? '' })
	);
</script>

<header>
	<div class="wrap bar">
		<a class="brand" href={current === 'landing' ? '#main' : home} data-sveltekit-reload>
			<img src={icon} alt="" width="28" height="28" />PrestoIDE
		</a>
		<nav aria-label={t.navLabel}>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- ページ内のアンカー、または resolve() の結果 -->
			<a class="wide" href={featuresHref}>
				{t.nav.features}
			</a>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- ページ内のアンカー、または resolve() の結果 -->
			<a class="wide" href={installHref}>
				{t.nav.install}
			</a>
			<a
				class="wide"
				href={lang === 'en'
					? resolve('/docs/[...slug]', { slug: '' })
					: resolve('/ja/docs/[...slug]', { slug: '' })}
				aria-current={current === 'docs' ? 'page' : undefined}
			>
				{t.nav.docs}
			</a>
			<a class="wide" href={repo} target="_blank" rel="external noopener">GitHub</a>
			<a
				href={switchHref}
				lang={lang === 'en' ? 'ja' : 'en'}
				hreflang={lang === 'en' ? 'ja' : 'en'}
				data-sveltekit-reload
			>
				{lang === 'en' ? '日本語' : 'English'}
			</a>
			<a class="button small" href="{repo}/releases/latest" target="_blank" rel="external noopener">
				{t.nav.download}
			</a>
		</nav>
	</div>
</header>

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 2;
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

	nav a:not(.button):hover {
		text-decoration: underline;
	}

	/* 太字にすると幅が変わって隣の項目がずれるので、下線で示す */
	nav a[aria-current='page'] {
		text-decoration: underline;
		text-underline-offset: 0.3em;
	}

	.brand {
		gap: 0.5rem;
		font-weight: 700;
	}

	@media (max-width: 860px) {
		nav a.wide {
			display: none;
		}
	}

	@media (max-width: 560px) {
		nav {
			gap: 0.75rem;
		}
	}
</style>
