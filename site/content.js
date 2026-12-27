/** Central editable content. All projects and artwork below are placeholders. */
window.portfolioContent = {
  name: 'Emily Dong', university: 'University of Michigan', majors: ['User Experience Design', 'Art and Design'],
  email: 'emdong@umich.edu', linkedin: 'https://www.linkedin.com/in/em-dong', github: 'https://github.com/EmDong09', instagram: 'https://www.instagram.com/emilydong.art/', resume: null,
  projects: [
    { id: 'campus', title: 'Aspect', category: 'digital', description: 'Internal dashboard for testing and refining the motion skills behind a lightweight agent harness for Adobe After Effects editing.', tags: ['Information Architecture', 'UI/UX Design', 'Interaction Design'], overview: 'An illustrative starting point for a campus resource finder. Explore a sample resource category below. Real research, project process, and case study content have yet to be added.', sample: true },
    { id: 'ritual', comingSoon: true, title: 'Fidget Companion', category: 'digital', description: 'A customizable fidget device and companion app that lets people personalize their sensory support for everyday stress and anxiety.', tags: ['User Research', 'UI/UX Design', 'Product Design'], overview: 'A sample interface exploring a quieter moment in the day. Try the mood selector below to see the concept respond. Responses are temporary and are not collected or saved.', sample: true },
    { id: 'loop', comingSoon: true, title: 'Shai Skin', category: 'digital', description: 'A conceptual skincare brand with a butterfly-inspired identity, packaging and signage built around the idea of transformation.', tags: ['Brand Identity Design', 'Packaging Design', 'Signage Design'], overview: 'A conceptual skincare brand built around the idea of transformation.', sample: true },
    { id: 'shelf', comingSoon: true, title: 'Ripe Archive', category: 'digital', description: 'A playful sparkling juice brand inspired by seasonal fruit, designed across identity, packaging and advertising.', tags: ['Packaging Design', 'Visual Identity', 'Advertisement Design'], overview: 'A playful sparkling juice brand inspired by seasonal fruit.', sample: true },
  ]
};

/**
 * @typedef {{src: string|null, alt: string, caption: string, width: number, height: number}} AboutImage
 * @typedef {{id: string, question: string, answer: string}} FAQ
 * @typedef {{id: string, name: string, description: string, category: string, summary?: string, icon?: string, url?: string|null}} Tool
 * @typedef {{title: string, lead: string, paragraphs: string[], images: AboutImage[], faqs: FAQ[], tools: Tool[], sampleToolkit: boolean, placeholderNotice: string|null, education: {institution: string, program: string, dates?: string|null, details?: string|null}, closing: string}} AboutContent
 */
/** @type {AboutContent} Editable sample copy; confirm personal details and tools before removing notices. */
window.portfolioContent.about = {
  title: 'About Me',
  greeting: 'About me',
  degrees: ['BSI in User Experience Design','BA in Art & Design'],
  bio: 'I started in fine arts, then expanded into graphic and UI/UX design to bring my creativity to the digital experiences people use. I still design like an artist, with a close eye on color and composition, and I use research and other people’s perspectives to make my work more enjoyable and intuitive.',
  placeholderNotice: 'This page is taking shape; some details are placeholders.',
  images: [
    {src: null, alt: '', caption: 'Portrait coming soon', width: 720, height: 900},
    {src: null, alt: '', caption: 'A glimpse of my creative process', width: 600, height: 450}
  ],
  faqs: [
    {id: 'designer', question: 'What kind of designer am I becoming?', answer: 'I’m exploring how research, interaction design, and visual storytelling can shape clear, considerate experiences.'},
    {id: 'exploring', question: 'What am I exploring lately?', answer: 'Right now, I’m experimenting with interface ideas, small prototypes, and ways to bring more personality into digital work.'},
    {id: 'outside-design', question: 'What do I enjoy outside of design?', answer: 'This space will eventually hold a few favorite hobbies, creative rituals, and things that keep me curious.'},
    {id: 'next', question: 'What would I like to work on next?', answer: 'I’m using this portfolio to collect my work and discover which questions I want to explore next.'}
  ],
  involvements: [
    {id:'atlas-digital',organization:'Atlas Digital',image:{src:'/assets/atlas-digital-logo.png',alt:'Atlas Digital logo',kind:'logo'},roles:[{title:'Product Designer',dates:'Sep 2026–Present'}],description:'Atlas Digital is a student organization at the University of Michigan building technology and design solutions for businesses, startups, and nonprofits. As a Product Designer, I help turn client needs into approachable digital experiences that support their goals.',logo:null,url:null},
    {id:'michigan-daily',organization:'The Michigan Daily (Web Team)',image:{src:'/assets/michigan-daily-logo.png',alt:'The Michigan Daily logo',kind:'logo'},roles:[{title:'UI/UX Designer',dates:'Sep 2026–Present'}],description:'The Michigan Daily is a student-run news organization independent of the university. On the Web Team’s product subteam, I help design apps and website features, collaborating with engineers and teams across the organization from research to implementation.',logo:null,url:null},
    {id:'mae-magazine',organization:'MA:E Magazine',image:{src:'/assets/mae-magazine-logo.png',alt:'MA:E Magazine logo',kind:'logo'},roles:[{title:'Layout Designer',dates:'Jan 2026–Present'},{title:'Assistant Design Director',dates:'Sep 2026–Present'}],description:'MA:E Magazine is a student publication and creative collective at the University of Michigan centered on the APIDA community. Among its multiple teams, I’m on the creative team’s design subteam, creating the final published layouts for editorial and photoshoot spreads.',logo:null,url:null}
  ],
  sampleToolkit: true,
  tools: [
    {id: 'figma', summary: 'Interface layouts & prototypes', name: 'Figma', description: 'Exploring interface layouts, components, and interactive flows.', category: 'Interface design', icon: 'F', url: null},
    {id: 'figjam', summary: 'Research & visual brainstorming', name: 'FigJam', description: 'Mapping questions, organizing ideas, and making sense of research.', category: 'Research & ideation', icon: 'Fj', url: null},
    {id: 'illustrator', summary: 'Vector illustration & layouts', name: 'Adobe Illustrator', description: 'Creating vector illustrations and experimenting with visual systems.', category: 'Vector & illustration', icon: 'Ai', url: null},
    {id: 'photoshop', summary: 'Image editing & compositions', name: 'Adobe Photoshop', description: 'Editing imagery and exploring compositions.', category: 'Image making', icon: 'Ps', url: null},
    {id: 'notion', summary: 'Notes & process documentation', name: 'Notion', description: 'Keeping project notes, references, and process documentation organized.', category: 'Organization', icon: 'N', url: null},
    {id: 'claude-code', summary: 'Interactive web prototypes', name: 'Claude Code', description: 'Turning early ideas into working web prototypes.', category: 'Prototyping', icon: '↗', url: null}
  ],
  education: {institution: 'University of Michigan', program: 'User Experience Design + Art and Design', dates: null, details: null},
  closing: 'Thanks for getting to know me.'
};

/** @type {{eyebrow: string, title: string, description: string, sampleNotice: string, disciplines: string[]}} */
window.portfolioContent.work = {
  eyebrow: 'A COLLECTION OF POSSIBILITIES',
  title: 'Thought into form.',
  description: 'Exploring digital experiences and visual expression, with room for ideas to grow.',
  sampleNotice: 'Sample projects shown while portfolio work is being added.',
  disciplines: ['User experience', 'Interface design', 'Visual expression']
};

/** @type {{eyebrow:string, title:string, description:string, notice:string, palettes:Array<{id:string,name:string,colors:string[]}>}} */
window.portfolioContent.playground = {
  eyebrow: 'SMALL EXPERIMENTS / OPEN POSSIBILITIES',
  title: 'Art',
  tagline: 'Paintings, illustrations, and handmade objects',
  description: 'An interactive space for color, form, and type. Change a setting, follow a curiosity, see what happens.',
  notice: 'Interactive placeholder studies created for this portfolio, ready to be replaced with personal explorations.',
  palettes: [
    {id:'studio',name:'Studio',colors:['#2949dc','#efb89a','#d8d1eb','#f8f6f0']},
    {id:'garden',name:'Garden',colors:['#40553e','#d4eaa4','#e9b995','#f5f0df']},
    {id:'afterhours',name:'After hours',colors:['#632f64','#b9b2df','#e8a573','#ede5f1']}
  ]
};

/** Editable sample narratives. Questions and directions below are proposals, not research findings or completed work. */
const sampleCaseStudies = {
 loop: {
  details: {projectType: 'Sample UX concept', team: null, tools: [], timeline: null},
  slug: 'local-loop', headline: 'A little closer to your neighborhood.',
  intro: 'A placeholder exploration of neighborhood discovery, using a simple interface to bring local possibilities into view.',
  question: 'How might a local discovery interface make it easier to explore nearby?',
  context: 'This sample is an early interface idea, not completed project work. Its purpose is to provide a structure for a future case study.',
  questions: ['What information helps someone decide whether to explore a place?', 'How could an interface make local discovery approachable?', 'What access information would need to be verified?'],
  direction: 'One possible direction pairs clear categories with concise place information. These ideas are proposals, rather than validated findings.',
  principles: [{title:'Stay close',body:'Keep nearby possibilities easy to browse.'},{title:'Offer useful context',body:'Leave space for practical, verified details.'},{title:'Make room for everyone',body:'Explore ways to communicate access information clearly.'}],
  flow: ['Explore nearby', 'Find a possibility', 'Learn more'],
  concept: 'The illustrative screen uses neighborhood-inspired shapes and simple place cards. Listings are placeholders and do not represent real businesses or events.',
  reflection: 'A real project would need research, verified listings, accessibility review, and testing. None of those activities or their outcomes are claimed in this sample.'
 },
 shelf: {
  details: {projectType: 'Sample UI concept', team: null, tools: [], timeline: null},
  slug: 'open-shelf', headline: 'Room for your next great read.',
  intro: 'A placeholder visual and interaction concept for discovering books through an inviting, readable interface.',
  question: 'How might a reading interface invite discovery without overwhelming the reader?',
  context: 'This sample provides a starting structure for a future reading-related case study. It is not completed work or a claim of user research.',
  questions: ['What information would help someone explore a book?', 'How could browsing feel more personal?', 'Which interface details would need usability testing?'],
  direction: 'A proposed direction uses editorial typography, a small set of categories, and a flexible reading collection. These choices have not been validated.',
  principles: [{title:'Invite curiosity',body:'Give a small amount of information room to breathe.'},{title:'Keep type readable',body:'Explore hierarchy and contrast before decoration.'},{title:'Support a next step',body:'Make the path from browsing to learning more clear.'}],
  flow: ['Browse a collection', 'Explore a title', 'Consider a next read'],
  concept: 'The abstract book covers and interface elements below are original placeholders, with no real catalog or recommendation data behind them.',
  reflection: 'Future work could replace these placeholders with actual exploration, feedback, and reflections. No testing results, client outcomes, or product impact are claimed.'
 },
 campus: {
  details: {projectType: 'Internal benchmarking dashboard', role: 'Designer', team: '2 Project Managers, 3 Software Analysts, 1 Designer', tools: ['Figma','Claude','Claude Code'], timeline: '2 months'},
  slug: 'campus-compass', headline: 'Aspect',
  intro: 'Aspect, an AI-powered media platform, contracted our team to build a lightweight AI agent harness aimed at making Adobe After Effects easier for people new to motion design. I designed an internal benchmarking dashboard that gives my team one shared place to test, store, grade and compare the harness’s motion design skills, so we can tell which ones are improving and why.',
  question: 'How might a campus resource finder make the first step feel easier?',
  designSections: [{"text": "I chose tools based on what each stage needed most. Early on, that was collaboration, so I kept the flat designs in Figma, where my team could easily view them and give feedback. Later it was flexibility, so I used Claude Code to help build a working prototype I could rapidly test and refine."}, {"inputsTitle": "Starting inputs", "inputs": [{"label": "Wireframe", "text": "From my project manager", "src": "/assets/aspect-pm-wireframe.png", "alt": "Initial benchmark dashboard wireframe provided by my project manager, showing navigation, metrics, a skills table and run details."}, {"label": "UI references", "text": "Curated online", "src": "/assets/aspect-ui-references.webp", "alt": "Four dashboard designs in a two by two grid, used as references for layout, metric cards, charts and side navigation."}, {"label": "Aspect’s home page", "text": "Colors and visual style", "src": "/assets/aspect-home-page.webp", "alt": "Aspect’s home page, with the headline The AI studio for creative teams, pink buttons and a canvas of images and videos with teammates’ cursors."}, {"label": "Navigation flowchart", "text": "Pages, metrics and flow", "src": "/assets/aspect-navigation-flowchart.png", "alt": "Navigation flowchart mapping the dashboard overview, test submission, evaluation and video archive, including metrics and quality feedback."}]}, {"flow": {"link": "Deploy with Claude Code", "stages": [{"title": "Flat designs", "from": "Claude", "to": "Figma", "who": "My design + team feedback"}, {"title": "Working prototype", "from": "Test", "to": "Refine", "who": "My front end + an analyst’s back end"}]}}, {"title": "Building from the first pass", "text": "The initial designs provided a useful skeleton, but the interactions were not yet defined. It was unclear whether clicking an element would open a pop-up or lead to another page. I spent the early part of the project mapping these interactions and designing each page and pop-up a user could encounter.", "comparison": "Defining pages and pop-ups", "visual": "first-pass"}, {"title": "Refining the details", "text": "Once the core navigation was in place, I reviewed the dashboard page by page to refine the content, clarify interactions, and fill gaps in the user flow. This included the following changes:", "items": ["Removed unnecessary subtext.", "Reorganized card content to improve readability.", "Removed visual elements that implied unsupported interactions.", "Clarified layout across pages with large collections.", "Removed redundant information to keep each page focused on its purpose.", "Defined missing flows for editing data and deleting test runs."]}, {"title": "Team feedback", "text": "I asked for my team’s feedback throughout the design process because they would use the dashboard internally. Their day-to-day use also served as a small-scale simulation of how the tool might be used if it were handed off to Aspect.", "feedback": [{"title": "Making test run cards clearly clickable", "text": "Video thumbnails made the cards look like video players rather than entry points to run details. I added an interaction cue to make their clickability clearer.", "comparison": "Test run card interaction", "comparisonImages": [{"label": "Before", "src": "/assets/aspect-card-interaction-before.png", "alt": "Test run card without a visual cue that clicking opens details."}, {"label": "After", "src": "/assets/aspect-card-interaction-after.png", "alt": "Hovered test run card with a blue outline, blurred background and a View details button."}]}, {"title": "Replacing skill pills with a drop-down", "text": "A row of individual skill filters took up too much space. I replaced the pills with a drop-down menu to reduce clutter.", "comparison": "Skills filter", "comparisonClass": "aspect-skills-filter", "comparisonImages": [{"label": "Before", "src": "/assets/aspect-skills-filter-before.png", "alt": "Video archive with a long row of individual skill filter pills."}, {"label": "After", "src": "/assets/aspect-skills-filter-after.png", "alt": "Video archive with compact skill and level drop-down filters."}]}, {"title": "Simplifying motion design terms", "text": "Motion design terms were unfamiliar to teammates who had not yet tested those skills. I added short, plain-language descriptions to make each skill easier to understand.", "comparisonClass": "aspect-motion-terms", "comparisonImages": [{"label": "Before", "src": "/assets/aspect-motion-terms-before.png", "alt": "Skills table listing motion design terms without explanations."}, {"label": "After", "src": "/assets/aspect-motion-terms-after.png", "alt": "Skills table with plain-language descriptions beneath each motion design term."}]}, {"title": "Keeping benchmarks in local testing", "text": "A software analyst pointed out that the team already ran benchmarks locally, so entering those results was more practical than rerunning checks in the dashboard. I reduced the upload flow from four steps to two: entering run details and local results, then reviewing and uploading.", "comparison": "Four-step to two-step upload flow", "comparisonClass": "aspect-benchmarks", "comparisonImages": [{"label": "Before", "src": "/assets/aspect-benchmarks-before.png", "alt": "Original four-step test submission flow with automated benchmark checks."}, {"label": "After", "src": "/assets/aspect-benchmarks-after.png", "alt": "Revised two-step upload flow with fields for benchmark results from local testing."}]}]}, {"title": "Testing the prototype", "text": "I walked through a test run in a prototyped version of the dashboard to review how the screens and interactions worked together.", "feedback": [{"title": "Refinement 1", "text": "Placeholder text", "comparison": "Prototype refinement 1"}, {"title": "Refinement 2", "text": "Placeholder text", "comparison": "Prototype refinement 2"}, {"title": "Refinement 3", "text": "Placeholder text", "comparison": "Prototype refinement 3"}, {"title": "Refinement 4", "text": "Placeholder text", "comparison": "Prototype refinement 4"}]}, {"title": "Design principles", "principles": [{"title": "Consistent shapes made interactions predictable", "text": "I used pill shapes for single-click buttons and rectangles for search bars and drop-downs that offered multiple or open-ended choices."}, {"title": "Color carried meaning", "colors": [{"name": "Red", "meaning": "Warnings", "color": "#d6383b"}, {"name": "Dark blue", "meaning": "Selected states and primary actions", "color": "#1b21b6"}, {"name": "Gray", "meaning": "Passive buttons", "color": "#565a78"}, {"name": "Green", "meaning": "Confirmations and checks", "color": "#3c9a3e"}]}, {"title": "Dense tables were a deliberate tradeoff", "text": "I prioritized keeping key test run information visible in the tables. Requiring users to open each run for those details would have added friction, so I retained enough information to support skimming and tracking, even at the cost of a denser layout."}]}],
  backgroundSections: [{"text": "A dashboard wasn’t part of the original scope. But as we tested skills, our videos, prompts, token costs and quality scores ended up scattered across separate tools, which made it difficult to keep test runs organized, compare results and systematically refine skills. So we decided to build a shared workspace where we could evaluate results, track improvements and choose the best version of each skill."}, {"beforeAfter": {"Before": ["Multiple files associated with each test scattered in the drive", "Hard to tell which skills had been tested, or how often", "Feedback couldn’t carry into the next test", "No easy way to know which run was best", "Motion design terms were unfamiliar to some of the team", "No single way to record a test’s details"], "After": ["All files and results saved together with each run’s upload", "See at a glance what’s tested, how often, and at which levels", "Feedback turns into an improved prompt for the next run", "Best run tracked per skill and level", "Plain-language descriptions explain each skill", "One guided upload for single, combined and storyboard tests"]}, "takeaway": {"lead": "The impact", "text": "less time searching for runs/skills, decisions made based on comparable data, and anyone on the team can pick up where someone else left off."}}],
  questions: ['What did students look for when they needed a resource?', 'Which details helped someone decide where to go?', 'How could a resource finder support different access needs?'],
  direction: 'The placeholder flow started with a broad category, narrowed the options, and left space for practical information. These were early design possibilities rather than validated decisions.',
  principles: [{title:'Starting with a need',body:'The proposed approach began with broad categories rather than requiring someone to know the name of a place.'},{title:'Providing useful context',body:'The proposed layout left room for location, access information, and accurate resource details.'},{title:'Clarifying the next step',body:'Each placeholder resource had one understandable action to continue.'}],
  flow: ['Chose a category','Explored resources','Planned a next step'],
  concept: 'The placeholder screen paired a campus-inspired map with category shortcuts. The demo contained no real resource listings or navigation data.',
  headlines: {
   background: 'Why build a dashboard?',
   'design-workflow': 'Share early, then test like a user',
   'design-iterations': 'Making dense data easier to navigate',
   'design-rationale': 'Why it looks and works this way',
   product: 'One shared place to test and compare skills',
   learnings: 'What designing the dashboard taught me'
  },
  learnings: [
   {title: 'Static screens hide most of the design', points: [
    {lead: 'A frame shows what a page looks like, not what happens when you click Edit, cancel, filter or upload.', text: 'Clicking through every flow end to end exposed undecided behavior and missing in-between states (edit mode, empty states, comparison) that reviewing frames one at a time never showed.'},
    {lead: 'Real content and real loading break the “perfect” layout.', text: 'Long prompts, two-line titles and videos loading over a real network caused flicker, overflow and alignment problems that neat placeholder content never raised.'}
   ]},
   {title: 'Design depends on how the data works', points: [
    {lead: 'Some rules come from the data, not the UI.', text: 'Skills and level decide which run is “Best”, so editing had to lock them. Costs aren’t recorded, so the dashboard says “Not recorded” instead of showing a made-up number.'},
    {lead: 'Know which changes are yours.', text: 'Layout and display tweaks were safe for me to make, but database rules needed Arnav. Pulling his changes before building, and knowing which branch was live, kept us from overwriting each other.'}
   ]},
   {title: 'Small, checked steps beat big pushes', points: [
    {lead: 'Checking each change in a local preview, asking “is this safe?” and making small commits', text: 'caught problems early and made any single change easy to undo.'},
    {lead: 'Keeping Figma and the README in sync is ongoing work.', text: 'Both drifted after each round of changes unless updated on purpose.'}
   ]}
  ],
  reflection: 'The placeholder concept still needed verified resource content, conversations with students, accessibility evaluation, and testing of the proposed flow. No research, usability results, or outcomes were claimed.'
 },
 ritual: {
  details: {projectType: 'Sample UI concept', team: null, tools: [], timeline: null},
  slug: 'everyday-rituals', headline: 'A small moment, just for you.',
  intro: 'An illustrative daily check-in concept exploring a calmer pace, expressive type, and a small moment of reflection.',
  question: 'How might a daily interface leave room to pause?',
  context: 'This placeholder explores the visual and interaction possibilities of a reflective daily interface. It makes no claims about mental-health benefits, habits, or user needs.',
  questions: ['What would make a check-in feel optional and approachable?', 'How much input feels appropriate for a brief interaction?', 'How could the interface respect someone’s privacy?'],
  direction: 'A proposed sequence offers a simple prompt, a small choice, and a short response. The visual direction uses warm neutrals and open space to explore a quieter experience.',
  principles: [{title:'Keep the invitation small',body:'Begin with one clear question instead of a long form.'},{title:'Make space for choice',body:'Treat participation as optional, without scores or streaks.'},{title:'Respect the moment',body:'Keep demo responses temporary and avoid collecting personal information.'}],
  flow: ['Arrive','Choose a mood','Take a moment'],
  concept: 'A sample check-in shows how a selected mood could change the interface response. The choice stays on this page only and is cleared when you leave or refresh.',
  reflection: 'Before becoming a real product, the concept would need a clearer purpose, feedback on tone and usability, and careful decisions about privacy. This sample includes no completed testing or measured outcomes.'
 },
};
window.portfolioContent.projects.forEach(project => { project.caseStudy = sampleCaseStudies[project.id]; });

/** Uploaded portrait and square artwork for the interactive gallery. */
window.portfolioContent.playground.studies = [
  {
    "id": "painting-01",
    "title": "A Vessel for Memories",
    "medium": "Painting",
    "category": "art",
    "src": "/assets/art/emily-dong-painting.jpg",
    "alt": "A painting of a car interior viewed from the back seat, with passengers and a tablet showing a drawing in progress.",
    "width": 3616,
    "height": 3616
  },
  {
    "id": "cherry-blossoms",
    "title": "Cherry Blossoms",
    "category": "art",
    "src": "/assets/art/emily-dong-cherry-blossoms.jpg",
    "width": 1500,
    "height": 2000,
    "medium": "Digital illustration",
    "alt": "Colorful kites and banners flying in a purple and orange sky above pink cherry blossoms, with the Washington Monument behind them."
  },
  {
    "id": "clover-stool",
    "title": "Clover Stool",
    "category": "art",
    "src": "/assets/art/emily-dong-clover-stool.jpg",
    "width": 1800,
    "height": 2400,
    "medium": "Woodworking",
    "alt": "A wooden stool with a clover-shaped seat and three angled legs."
  },
  {
    "id": "portrait-purple",
    "title": "Winter Mornings",
    "category": "art",
    "src": "/assets/art/emily-dong-portrait-purple.jpg",
    "width": 1794,
    "height": 2400,
    "medium": "Painting",
    "alt": "A figure wrapped in purple fabric, with softly lit hands and a textured violet background."
  },
  {
    "id": "comic",
    "title": "Comic",
    "category": "art",
    "src": "/assets/art/emily-dong-comic.jpg",
    "width": 3106,
    "height": 2400,
    "medium": "Digital illustration",
    "alt": "A two-page comic about a small character in goggles who wanders a lush green landscape, meets a butterfly, and finds a four-leaf clover."
  },
  {
    "id": "tomato-study",
    "title": "Cherry Tomatoes",
    "category": "art",
    "src": "/assets/art/emily-dong-artwork-3182.jpg",
    "width": 1721,
    "height": 2400,
    "medium": "Painting",
    "alt": "A painting of red and orange cherry tomatoes casting shadows on blue and white gingham fabric."
  },
  {
    "id": "serenity",
    "title": "Serenity",
    "category": "art",
    "src": "/assets/art/emily-dong-serenity.jpg",
    "width": 2000,
    "height": 1600,
    "medium": "Digital painting",
    "alt": "An abstract artwork of softly glowing yellow and white lights over hazy greens and blues, with a warm orange edge on the right."
  },
  {
    "id": "youthful-chaos",
    "title": "Youthful Chaos",
    "category": "art",
    "src": "/assets/art/emily-dong-youthful-chaos.jpg",
    "width": 1714,
    "height": 2400,
    "medium": "Digital illustration",
    "alt": "A colorful portrait of a smiling child surrounded by blue and yellow botanical outlines and rippling water."
  },
  {
    "id": "festival-of-lights",
    "title": "Festival of Lights",
    "category": "art",
    "src": "/assets/art/emily-dong-festival-of-lights.jpg",
    "width": 2000,
    "height": 2000,
    "medium": "Digital illustration",
    "alt": "Eight lit diya lamps and red marigold flowers arranged in a circle on a glowing golden plate, seen from above."
  },
  {
    "id": "set-free",
    "title": "Set Free",
    "medium": "Mixed media",
    "category": "art",
    "src": "/assets/art/emily-dong-set-free.jpg",
    "alt": "A collage with a graphite angel, colorful cosmic background, a bird, and layered landscape imagery.",
    "width": 2700,
    "height": 3600
  },
  {
    "id": "cooking-study",
    "title": "Mom’s Cooking",
    "category": "art",
    "src": "/assets/art/emily-dong-cooking-study.jpg",
    "width": 1800,
    "height": 2400,
    "medium": "Painting",
    "alt": "A person cooking at a stove, with expressive blue and orange paint drips and visible sketch lines."
  },
  {
    "id": "christmas-cookies",
    "title": "Christmas Cookies",
    "category": "art",
    "src": "/assets/art/emily-dong-christmas-cookies.jpg",
    "width": 1555,
    "height": 2000,
    "medium": "Digital illustration",
    "alt": "Gingerbread cookies and rolled dough dusted with flour, with ornaments, holly, yellow stars, and glowing string lights."
  },
  {
    "id": "morning-commute",
    "title": "Morning Commute",
    "category": "art",
    "src": "/assets/art/emily-dong-morning-commute.jpg",
    "width": 1800,
    "height": 2400,
    "medium": "Digital painting",
    "alt": "A portrait of a commuter in profile beside a sunlit train window, with warm light against a dark interior."
  },
  {
    "id": "painted-tote",
    "title": "Tote Bag",
    "category": "art",
    "src": "/assets/art/emily-dong-painted-tote.jpg",
    "width": 1800,
    "height": 2400,
    "medium": "Painting",
    "alt": "A canvas tote hand-painted with pink blossoms, colorful fruit, and turquoise geometric shapes."
  },
  {
    "id": "street-painter",
    "title": "The World is Your Oyster",
    "category": "art",
    "src": "/assets/art/emily-dong-street-painter.jpg",
    "width": 1745,
    "height": 2400,
    "medium": "Digital painting",
    "alt": "An artist painting at an easel on a sunlit street, surrounded by warm architecture and a bicycle."
  },
  {
    "id": "seated-figures",
    "title": "Fatigue",
    "category": "art",
    "src": "/assets/art/emily-dong-seated-figures.jpg",
    "width": 1800,
    "height": 2400,
    "medium": "Painting",
    "alt": "Two seated figures leaning forward, combining painted blue fabric with sketched ochre trousers."
  },
  {
    "id": "figure-study",
    "title": "Manifestation of Anxiety",
    "category": "art",
    "src": "/assets/art/emily-dong-figure-study.jpg",
    "width": 1787,
    "height": 2400,
    "medium": "Pastel drawing",
    "alt": "A figure holding the hem of a purple shirt against a peach background."
  },
  {
    "id": "autumn",
    "title": "Autumn",
    "category": "art",
    "src": "/assets/art/emily-dong-autumn.jpg",
    "width": 2000,
    "height": 1978,
    "medium": "Digital painting",
    "alt": "Golden autumn treetops under a bright blue sky, with yellow and orange leaves blowing in the wind."
  },
  {
    "id": "cola",
    "title": "Cola",
    "category": "art",
    "src": "/assets/art/emily-dong-cola.jpg",
    "width": 1080,
    "height": 1080,
    "medium": "Digital illustration",
    "alt": "A small brown bear hugging a glass cola bottle as soda splashes out and the red cap flies off, on a pale green starburst."
  }
];
