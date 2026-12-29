// Establish the About page's entrance visibility before the browser can paint page content.
export function entryGuard(){
 const classes=['about-entry-boot','art-wait'];
 const selectors='.about-entry-boot .about-lead,.about-entry-boot .about-bio,.about-entry-boot .page-next,.about-entry-boot .picnic,.about-entry-boot .about-page>footer';
 return `<script>document.documentElement.classList.add(...${JSON.stringify(classes)});window.addEventListener('load',()=>document.documentElement.classList.remove('about-entry-boot'),{once:true});</script><style>@media(prefers-reduced-motion:no-preference){${selectors}{opacity:0!important;transition:none!important}}</style>`;
}
