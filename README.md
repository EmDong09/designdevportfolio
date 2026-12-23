# Emily Dong — portfolio

The current portfolio for Emily Dong, a University of Michigan student studying User Experience Design + Art and Design. It includes Home, Work, Playground, About, and four dedicated sample case-study pages.

This version uses HTML, CSS, and JavaScript with original SVG/CSS artwork. Matter.js is the only runtime dependency and powers the About-page pill pile. The build copies it locally, so the site does not require a CDN. The earlier React application has been removed from the current source tree.

## Preview and build

Requires Node.js 20 or newer. Run `npm ci` and `npm run build` before the first preview.

```sh
npm ci
npm run build
npm run dev
# Open http://127.0.0.1:5173/

npm run build
# Regenerates pages and copies the finished site to dist/

npm run preview
# Serves the production build from dist/
```

To choose another port: `npm run dev -- --port 5174` or `npm run preview -- --port 5174`.

The preview is local to your computer. These commands and GitHub pushes do not publish the site. Stop the preview with Ctrl+C. A future static host should serve the contents of `dist/`, with directory index support for direct route loading.

## Source structure

- `site/index.html`: editable homepage. Shared navigation, contact and footer markup live in `scripts/templates/`.
- `site/content.js`: editable identity, sample projects, About copy, FAQs, tools, case-study narratives/metadata, and Playground studies. The supplied email is configured; optional résumé and social URLs remain empty until provided.
- `site/modern.css`: shared modern visual theme, loaded after structural styles. Includes reduced card radii, black pill buttons, and the home hero layout.
- `site/style.css`: shared structure and original artwork styling.
- `site/hero-typewriter.js`: headline entrance. The name's cut-out letters open one by one, then the subtitle fades in; reduced-motion preferences skip the animation.
- `site/hero-scene.js`: animated home hero (WebGL) made from Emily's painting: drifting clouds and petals, petals that lift one by one, and a glowing lens flare. Amounts are in `MOTION` at the top. It pauses offscreen and shows a still frame for reduced motion. The name is cut out of a solid band that continues the navigation; its letter shapes are inline SVG in `site/index.html`, drawn from Archivo Black at a narrower width (SIL Open Font License). The darker sky behind it is `SHADE` in the same file, with a matching CSS gradient on the still picture.
- `site/assets/hero/`: `wide` (landscape screens) and `tall` (portrait screens), for each a looping `-clouds` strip and a `-mask` (green: what the breeze moves, red: where clouds stay still), and a `-bed` (the picture without its loose blossoms). `blossoms.webp` and `blossoms.json` hold the cut-out petals and where they go; `petals` is the floating ones.
- `scripts/compose-hero.py`: rebuilds those files from `scripts/hero/painting.jpg`, using the petal outlines in `scripts/hero/blossoms.py`. Only needed when the artwork changes.
- `site/project-art.js` and `site/app.js`: shared artwork, project links and collection filters.
- `site/about.css`, `site/work.css`, `site/playground.css`, and `site/case-study.css`: page-specific structure.
- `site/about-pills.css`, `site/about-pill-physics.js`, and `site/about-pills.js`: responsive About landing layout, capsule collision bodies, and one-time drop animation. Edit `about.pills` in `site/content.js` to swap placeholder fills for images.
- `scripts/build-*.mjs`: generators for About, Work, Playground, and case-study pages.
- `scripts/templates/playground-experiments.html`: interactive panels for the gallery previews.
- `scripts/serve.mjs`: local-only development and production preview server.

After editing shared copy, navigation, templates, or styles, run `npm run build` to update all generated pages and their stylesheet/script revisions. Do not edit generated secondary-page HTML directly.

## Design skill

`.claude/skills/hallmark/` is a copy of [Hallmark](https://github.com/Nutlope/hallmark) 2.0.0 (MIT, commit `04977e1`), a design skill for Claude Code. Use `/hallmark audit <path>` for a report or `/hallmark redesign <path>` to rebuild a page. It is a development aid and is not part of the published site.

## Routes and interactions

- `/`: animated introduction, all four case-study cards and shared footer.
- `/work/`: filterable project collection.
- `/playground/`: masonry gallery with filters and accessible enlarged previews.
- `/about/`: introduction, independent native FAQ accordions, sample toolkit, and education.
- `/work/campus-compass/`, `/work/everyday-rituals/`, `/work/local-loop/`, `/work/open-shelf/`: sample case studies, project metadata, section-title sidebar, interactive concept demonstrations, and related projects.

The top navigation scrolls offscreen. Case-study section navigation enters beside the introduction and stays fixed thereafter; mobile layouts use labeled tabs. Its Back link aligns with the section text. Projects open full pages rather than project dialogs.

## Replacing placeholders

Projects, toolkit entries, biography filler, artwork and case-study narratives are explicitly samples or placeholders. Replace them with real work before removing their labels. No research results, employment, awards, dates, team members, tools used, or contact details have been invented. Missing team/tool/timeline metadata displays “To be added.” Gallery artwork is original placeholder art, not a claim of Emily’s submitted work.

To add real artwork, put local files under `site/`, provide accurate alt text and intrinsic dimensions, and update the relevant content or generator. Keep optional URLs absent until genuine destinations exist. All demo inputs/settings remain in the browser and are not saved or submitted.

## Assets and verification

Artwork is original CSS/SVG. Display fonts use local Bodoni/Didot with serif fallbacks; body fonts use a system sans stack. No reference-site photos, portraits, logos, font downloads, or third-party media are included.

The broad design references were belleduffner.com, jessicahsu.design/about, and a user-supplied landing-page image. Their assets and copy were not reproduced.

Build and JavaScript syntax checks pass. Local route and asset checks cover all eight pages. Sidebar state was checked in code for its reveal, section selection, footer and mobile behavior. Visual/keyboard browser and viewport QA remain unverified because local browser-agent access was blocked by a saved permission setting; these checks are not an accessibility certification.


The shared footer uses `scripts/templates/shared-footer.html` for its Links and Contact columns. Its email is supplied in `site/content.js`; optional résumé, LinkedIn and Instagram URLs populate real links only when provided. The homepage has its hero, full case-study card grid and footer. All four sample project images and titles open dedicated pages, with no overlay buttons.

The hero entrance replays on homepage refresh and direct entry. Internal navigation returns to a fully loaded page. Once typing finishes, the subtitle, individual cards and footer reveal in a top-to-bottom cascade. Work in the main navigation points to `/#work`.
