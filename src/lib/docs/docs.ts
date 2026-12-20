import { Marked, type Tokens } from 'marked';
import type { Lang } from '../content';

export interface DocPage {
	lang: Lang;
	/** URL の docs/ 以降。トップは空文字 */
	slug: string;
	title: string;
	description: string;
	section: string;
	order: number;
	body: string;
}

export interface NavSection {
	id: string;
	title: string;
	pages: { slug: string; title: string }[];
}

export interface Heading {
	id: string;
	text: string;
}

const sectionTitles: Record<Lang, Record<string, string>> = {
	en: { plugins: 'Writing plugins', bundled: 'Bundled plugins', guides: 'Guides' },
	ja: { plugins: 'プラグインを作る', bundled: '同梱プラグイン', guides: 'ガイド' }
};
const sectionOrder = ['plugins', 'bundled', 'guides'];

const files = import.meta.glob<string>('/src/content/docs/**/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

function parse(path: string, raw: string): DocPage {
	const m = /^\/src\/content\/docs\/(en|ja)\/(.+)\.md$/.exec(path);
	if (!m) throw new Error(`docs: unexpected path ${path}`);
	const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(raw);
	if (!fm) throw new Error(`docs: ${path} has no front matter`);
	const meta: Record<string, string> = {};
	for (const line of fm[1].split(/\r?\n/)) {
		const kv = /^(\w+):\s*(.*)$/.exec(line);
		if (kv) meta[kv[1]] = kv[2].replace(/^"(.*)"$/, '$1');
	}
	for (const key of ['title', 'description']) {
		if (!meta[key]) throw new Error(`docs: ${path} needs "${key}"`);
	}
	const slug = m[2] === 'index' ? '' : m[2].replace(/\/index$/, '');
	return {
		lang: m[1] as Lang,
		slug,
		title: meta.title,
		description: meta.description,
		section: meta.section ?? '',
		order: Number(meta.order ?? 0),
		body: raw.slice(fm[0].length)
	};
}

const pages = Object.entries(files).map(([path, raw]) => parse(path, raw));

export function allPages(lang: Lang): DocPage[] {
	return pages.filter((p) => p.lang === lang);
}

export function findPage(lang: Lang, slug: string): DocPage | undefined {
	return pages.find((p) => p.lang === lang && p.slug === slug);
}

export function navigation(lang: Lang): NavSection[] {
	return sectionOrder
		.map((id) => ({
			id,
			title: sectionTitles[lang][id],
			pages: allPages(lang)
				.filter((p) => p.section === id)
				.sort((a, b) => a.order - b.order)
				.map((p) => ({ slug: p.slug, title: p.title }))
		}))
		.filter((s) => s.pages.length > 0);
}

function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/<[^>]*>/g, '')
		.replace(/[^\p{L}\p{N}\s_-]/gu, '')
		.trim()
		.replace(/\s+/g, '-');
}

/** Markdown を HTML にする。本文はこのリポジトリの固定の文書だけなので、生の HTML は通す */
export function render(body: string): { html: string; headings: Heading[] } {
	const headings: Heading[] = [];
	const used = new Map<string, number>();
	const marked = new Marked({
		gfm: true,
		renderer: {
			heading(this, token: Tokens.Heading) {
				const text = this.parser.parseInline(token.tokens);
				const base = slugify(text) || 'section';
				const n = used.get(base) ?? 0;
				used.set(base, n + 1);
				const id = n === 0 ? base : `${base}-${n}`;
				if (token.depth === 2) headings.push({ id, text: text.replace(/<[^>]*>/g, '') });
				return `<h${token.depth} id="${id}">${text}</h${token.depth}>\n`;
			},
			link(this, token: Tokens.Link) {
				const text = this.parser.parseInline(token.tokens);
				const title = token.title ? ` title="${token.title.replace(/"/g, '&quot;')}"` : '';
				const external = /^https?:\/\//.test(token.href);
				const attrs = external ? ' target="_blank" rel="external noopener"' : '';
				return `<a href="${token.href}"${title}${attrs}>${text}</a>`;
			}
		}
	});
	return { html: marked.parse(body, { async: false }), headings };
}
