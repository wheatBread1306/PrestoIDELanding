<script lang="ts">
	const repo = 'https://github.com/wheatBread1306/PrestoIDE';
</script>

<footer>
	<div class="wrap bar">
		<span>© 2026 wheatBread1306</span>
		<nav>
			<a href="https://wheatbread.dev/" target="_blank" rel="external noopener">wheatbread.dev</a>
			<a href={repo} target="_blank" rel="external noopener">GitHub</a>
			<a href={`${repo}/blob/main/LICENSE`} target="_blank" rel="external noopener">MIT License</a>
		</nav>
	</div>
</footer>

<style>
	footer {
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 0.9rem;
		padding-block: 1rem;
	}

	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.5rem;
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.25rem;
	}

	nav a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--text);
		text-decoration: none;
	}

	nav a:hover {
		text-decoration: underline;
	}

	@media (max-width: 560px) {
		nav {
			gap: 0.75rem;
		}
	}
</style>
