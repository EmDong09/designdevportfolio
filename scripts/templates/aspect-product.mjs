// The finished dashboard, one tab per page. Each frame keeps the menu still while the page scrolls.
const screens=[
 {id:'overview',name:'Overview',text:'See quality over time, average token use and which skills get tested most.',alt:'Overview page with run totals, a chart of runs and quality, runs by level, most tested skills, recent activity and the most recent runs',height:3318,phone:6426},
 {id:'upload',name:'Upload',text:'Save a test’s prompt, video, project file, token cost and scores together.',alt:'Empty upload page with fields for a test’s skill, level, token cost, prompt, video, project file and benchmark results',height:2166,phone:4892},
 {id:'skills',name:'Skills',text:'Look up what each skill does, how often it’s been tested and its best quality score.',alt:'Skills page with a table of seven skills showing descriptions, tests, levels, best quality, average tokens and last run',height:1356,phone:2150},
 {id:'archive',name:'Archive',text:'Find and rewatch any test video, with the best runs tagged.',alt:'Archive page with a grid of test videos labeled by level and skill',height:1881,phone:8936},
];
export function renderAspectProduct(escape){
 const tab=(s,i)=>`<button type="button" role="tab" id="product-tab-${s.id}" aria-controls="product-panel-${s.id}" aria-selected="${!i}"${i?' tabindex="-1"':''}>${s.name}</button>`;
 const src=(s,part='')=>`/assets/aspect-product-${s.id}${part}.webp`;
 const panel=(s,i)=>`<div class="product-panel" role="tabpanel" id="product-panel-${s.id}" aria-labelledby="product-tab-${s.id}"${i?' hidden':''}><div class="product-frame"><img class="product-menu" src="${src(s,'-menu')}" alt="" width="372" height="1158" loading="lazy" decoding="async"><div class="product-scroll" role="region" tabindex="0" aria-label="${s.name} page, scrollable"><picture><source media="(max-width: 700px)" srcset="${src(s,'-phone')}" width="860" height="${s.phone}"><img src="${src(s)}" alt="${escape(s.alt)}" width="1788" height="${s.height}" loading="lazy" decoding="async"></picture></div></div><p>${escape(s.text)}</p></div>`;
 return `<div class="product-tour"><div class="product-tabs" role="tablist" aria-label="Dashboard pages">${screens.map(tab).join('')}</div><p class="product-note">Scroll inside each screen to see the full page. Everything shown is mock data.</p>${screens.map(panel).join('')}</div>`;
}
