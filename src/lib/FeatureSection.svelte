<script lang="ts">
	import type { Feature, Lang } from './content';
	import Screenshot from './Screenshot.svelte';

	let { feature, lang, zoom }: { feature: Feature; lang: Lang; zoom: string } = $props();
	let selected = $state(0);
	let shot = $derived(feature.shots[selected]);
	const buttons: HTMLButtonElement[] = [];

	function onkeydown(event: KeyboardEvent) {
		const last = feature.shots.length - 1;
		const next = {
			ArrowRight: selected === last ? 0 : selected + 1,
			ArrowLeft: selected === 0 ? last : selected - 1,
			Home: 0,
			End: last
		}[event.key];
		if (next === undefined) return;
		event.preventDefault();
		selected = next;
		buttons[next].focus();
	}
</script>

<section id={feature.id} class="feature" aria-labelledby="{feature.id}-title">
	<div class="intro">
		<div>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- content.ts の固定の文言 -->
			<h2 class="phrase" id="{feature.id}-title">{@html feature.title}</h2>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- content.ts の固定の文言 -->
			<p class="phrase">{@html feature.body}</p>
		</div>
		<ul>
			{#each feature.points as point (point)}
				<li>{point}</li>
			{/each}
		</ul>
	</div>

	<div class="tabs" role="tablist" aria-labelledby="{feature.id}-title">
		{#each feature.shots as item, i (item.file)}
			<button
				bind:this={buttons[i]}
				type="button"
				role="tab"
				id="{feature.id}-tab-{i}"
				aria-controls="{feature.id}-panel"
				aria-selected={i === selected}
				tabindex={i === selected ? 0 : -1}
				onclick={() => (selected = i)}
				{onkeydown}
			>
				{item.label}
			</button>
		{/each}
	</div>
	<div id="{feature.id}-panel" role="tabpanel" aria-labelledby="{feature.id}-tab-{selected}">
		<Screenshot {lang} file={shot.file} alt={shot.alt} {zoom} />
	</div>
</section>

<style>
	.feature {
		padding-block: 6rem 0;
	}

	.intro {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem 4rem;
		align-items: end;
		margin-bottom: 2.5rem;
	}

	h2 {
		margin: 0 0 0.75rem;
		font-size: clamp(1.6rem, 3.2vw, 2.25rem);
	}

	p {
		margin: 0;
		color: var(--muted);
	}

	ul {
		margin: 0;
		padding-left: 1.2rem;
	}

	li {
		margin-block: 0.35rem;
	}

	li::marker {
		color: var(--blue-light);
	}

	/* 本体のエディタのタブと同じ形 */
	.tabs {
		display: flex;
		overflow-x: auto;
		gap: 2px;
	}

	button {
		flex: none;
		min-height: 44px;
		padding: 0 1.1rem;
		font: inherit;
		font-size: 0.9rem;
		color: var(--muted);
		background: transparent;
		border: 0;
		border-bottom: 2px solid transparent;
		cursor: pointer;
	}

	button:hover {
		color: var(--text);
		background: var(--panel);
	}

	button[aria-selected='true'] {
		color: var(--text);
		background: var(--panel);
		border-bottom-color: var(--blue-light);
	}

	button:focus-visible {
		outline-offset: -3px;
	}

	@media (max-width: 760px) {
		.feature {
			padding-top: 4rem;
		}

		.intro {
			grid-template-columns: minmax(0, 1fr);
			margin-bottom: 1.5rem;
		}
	}
</style>
