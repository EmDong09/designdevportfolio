// Establish entrance visibility before the browser can paint page content.
export function entryGuard(page){
 const about=page==='about';
 const classes=about?'about-entry-boot art-wait':'play-entry-boot play-layout-boot art-wait';
 const selectors=about?'.about-entry-boot .about-lead,.about-entry-boot .about-bio,.about-entry-boot .page-next,.about-entry-boot .picnic,.about-entry-boot .about-page>footer':'.play-entry-boot .play-tagline,.play-entry-boot .page-next,.play-entry-boot .arc-controls';
 return `<script>document.documentElement.classList.add(...${JSON.stringify(classes.split(' '))});window.addEventListener('load',()=>document.documentElement.classList.remove(...${JSON.stringify(classes.split(' ').filter(name=>name!=='art-wait'))}),{once:true});</script><style>@media(prefers-reduced-motion:no-preference){${selectors}{opacity:0!important;transition:none!important}}${about?'':'.play-layout-boot .arc-viewport{visibility:hidden}'}</style>`;
}
