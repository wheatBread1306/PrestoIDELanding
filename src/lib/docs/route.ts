import { error } from '@sveltejs/kit';
import type { Lang } from '../content';
import { allPages, findPage, navigation, render } from './docs';

export function entries(lang: Lang) {
	return allPages(lang).map((p) => ({ slug: p.slug }));
}

export function load(lang: Lang, rawSlug: string) {
	// trailingSlash: 'always' のため、末尾の / が付いて届く
	const slug = rawSlug.replace(/\/$/, '');
	const page = findPage(lang, slug);
	if (!page) error(404, 'Not found');
	const other = findPage(lang === 'en' ? 'ja' : 'en', slug);
	return {
		lang,
		slug,
		title: page.title,
		description: page.description,
		...render(page.body),
		nav: navigation(lang),
		otherSlug: other ? other.slug : null
	};
}
