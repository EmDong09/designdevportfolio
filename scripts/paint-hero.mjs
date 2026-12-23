// Repaints site/assets/hero/*.webp from scripts/hero/painter.js.
// Only needed when the artwork changes; `npm run build` does not run it.
// Needs Playwright with Chromium: npm install --no-save playwright && npx playwright install chromium
import {createRequire} from 'node:module';
import {writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const here=path=>fileURLToPath(new URL(path,import.meta.url));
const browser=await chromium.launch();
try{
 const page=await browser.newPage();
 await page.addScriptTag({path:here('../site/hero-layout.js')});
 await page.addScriptTag({path:here('./hero/painter.js')});
 const layers=await page.evaluate(()=>window.paintHero());
 await mkdir(here('../site/assets/hero'),{recursive:true});
 for(const [name,url] of Object.entries(layers)){
  const bytes=Buffer.from(url.split(',')[1],'base64');
  await writeFile(here(`../site/assets/hero/${name}.webp`),bytes);
  console.log(`${name}.webp ${Math.round(bytes.length/1024)} KB`);
 }
}finally{await browser.close();}
