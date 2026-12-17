<script lang="ts">
	import { asset } from '$app/paths';
	import type { Lang, ShotFile } from './content';

	interface Props {
		lang: Lang;
		file: ShotFile;
		alt: string;
		zoom: string;
		eager?: boolean;
	}

	let { lang, file, alt, zoom, eager = false }: Props = $props();
	let full = $derived(asset(`screenshots/${lang}/${file}.webp`));
	let medium = $derived(asset(`screenshots/${lang}/${file}-1100.webp`));
	let crop = $derived(asset(`screenshots/${lang}/${file}-crop.webp`));
</script>

<a class="shot" href={full} target="_blank" rel="external noopener">
	<picture>
		<source media="(max-width: 640px)" srcset={crop} width="760" height="570" />
		<img
			src={full}
			srcset="{medium} 1100w, {full} 1822w"
			sizes="(max-width: 1180px) 100vw, 1140px"
			{alt}
			width="1822"
			height="1141"
			loading={eager ? 'eager' : 'lazy'}
			fetchpriority={eager ? 'high' : 'auto'}
		/>
	</picture>
	<span class="visually-hidden">({zoom})</span>
</a>

<style>
	.shot {
		display: block;
		border: 1px solid var(--line-strong);
		border-radius: 8px;
		overflow: hidden;
		background: var(--bg);
	}

	img {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
