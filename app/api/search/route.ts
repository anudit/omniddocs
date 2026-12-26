import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';

// The whole index, built once and searched in the browser.
export const revalidate = false;
export const { staticGET: GET } = createFromSource(source);
