import { entries as docEntries, load as docLoad } from '../../../../lib/docs/route';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => docEntries('ja');

export const load: PageLoad = ({ params }) => docLoad('ja', params.slug);
