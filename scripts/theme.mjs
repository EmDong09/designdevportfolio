import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const revision=createHash('sha256').update(await readFile(new URL('../site/modern.css',import.meta.url))).digest('hex').slice(0,12);
// Inline, so the browser knows before the first paint that page changes crossfade (styled at the end of modern.css).
export const pageFade='<style>@view-transition{navigation:auto}@media(prefers-reduced-motion:reduce){@view-transition{navigation:none}}</style>';
export const themeLink=`${pageFade}<link rel="stylesheet" href="https://use.typekit.net/liy1aeu.css?v=source-sans-20261122"><link rel="stylesheet" href="/modern.css?v=${revision}">`;
