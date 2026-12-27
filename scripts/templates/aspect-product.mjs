// The finished dashboard, one tab per page. Each frame keeps the menu still while the page scrolls.
const screens=[
 {id:'overview',name:'Overview',alt:'Overview page with run totals, a chart of runs and quality, runs by level, most tested skills, recent activity and the most recent runs',height:3318,phone:6426},
 {id:'upload',name:'Upload',alt:'Empty upload page with fields for a test’s skill, level, token cost, prompt, video, project file and benchmark results',height:2166,phone:4892,sticky:'<div class="product-sticky"><img src="/assets/aspect-product-upload-recorded.webp" alt="What gets recorded: a checklist that fills in as you complete the form" width="510" height="755" loading="lazy" decoding="async"></div>'},
 {id:'skills',name:'Skills',alt:'Skills page with a table of seven skills showing descriptions, tests, levels, best quality, average tokens and last run',height:1356,phone:2150},
 {id:'archive',name:'Archive',alt:'Archive page with a grid of test videos labeled by level and skill',height:1881,phone:8936},
];
export function renderAspectProduct(escape){
 const tab=(s,i)=>`<button type="button" role="tab" id="product-tab-${s.id}" aria-controls="product-panel-${s.id}" aria-selected="${!i}"${i?' tabindex="-1"':''}>${s.name}</button>`;
 const src=(s,part='')=>`/assets/aspect-product-${s.id}${part}.webp`;
 const panel=(s,i)=>`<div class="product-panel" role="tabpanel" id="product-panel-${s.id}" aria-labelledby="product-tab-${s.id}"${i?' hidden':''}><div class="product-frame"><img class="product-menu" src="${src(s,'-menu')}" alt="" width="372" height="1158" loading="lazy" decoding="async"><div class="product-scroll" role="region" tabindex="0" aria-label="${s.name} page, scrollable"><div class="product-page"><picture><source media="(max-width: 700px)" srcset="${src(s,'-phone')}" width="860" height="${s.phone}"><img src="${src(s)}" alt="${escape(s.alt)}" width="1788" height="${s.height}" loading="lazy" decoding="async"></picture>${s.sticky||''}</div></div></div></div>`;
 return `<div class="product-tour"><div class="product-tabs" role="tablist" aria-label="Dashboard pages">${screens.map(tab).join('')}</div><p class="product-note">Scroll inside each screen to see the full page. Everything shown is mock data.</p>${screens.map(panel).join('')}</div>`;
}
