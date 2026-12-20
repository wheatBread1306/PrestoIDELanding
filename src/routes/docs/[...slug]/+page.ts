import { entries as docEntries, load as docLoad } from '../../../lib/docs/route';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => docEntries('en');

export const load: PageLoad = ({ params }) => docLoad('en', params.slug);
