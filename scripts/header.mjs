import {readFile} from 'node:fs/promises';
// The logo travels inside the page, so it is there from the first paint and never blinks between pages.
const logo=(await readFile(new URL('../site/assets/emily-dong-flower.svg',import.meta.url))).toString('base64');
const template=(await readFile(new URL('./templates/shared-header.html',import.meta.url),'utf8')).trim().replace('src="/assets/emily-dong-flower.svg"',`src="data:image/svg+xml;base64,${logo}"`);
export function headerFor(section){
 const destination={work:'/#work',playground:'/playground/',about:'/about/'}[section];
 return destination?template.replace(`href="${destination}"`,`href="${destination}" aria-current="page"`):template;
}
