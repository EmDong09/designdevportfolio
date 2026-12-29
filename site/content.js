/** Central editable content. All projects and artwork below are placeholders. */
window.portfolioContent = {
  name: 'Emily Dong', university: 'University of Michigan', majors: ['User Experience Design', 'Art and Design'],
  email: 'emdong@umich.edu', linkedin: 'https://www.linkedin.com/in/em-dong', github: 'https://github.com/EmDong09', instagram: 'https://www.instagram.com/emilydong.art/', resume: null,
  // hidden: true keeps a project in the code but takes its card and page off the website.
  projects: [
    { id: 'campus', title: 'Aspect', category: 'digital', description: 'Internal dashboard for testing and refining the motion skills behind a lightweight agent harness for Adobe After Effects editing.', tags: ['Information Architecture', 'UI/UX Design', 'Interaction Design'], overview: 'An illustrative starting point for a campus resource finder. Explore a sample resource category below. Real research, project process, and case study content have yet to be added.', sample: true },
    { id: 'ritual', comingSoon: true, title: 'Fidget Companion', category: 'digital', description: 'A customizable fidget device and companion app that lets people personalize their sensory support for everyday stress and anxiety.', tags: ['User Research', 'UI/UX Design', 'Product Design'], overview: 'A sample interface exploring a quieter moment in the day. Try the mood selector below to see the concept respond. Responses are temporary and are not collected or saved.', sample: true },
    { id: 'library', title: 'Millburn Library', category: 'visual', description: 'A cohesive visual symbol system that aims to make navigating a library and understanding its cultural expectations easier.', tags: ['Iconography', 'Wayfinding'] },
    { id: 'snipes', comingSoon: true, title: 'The Michigan Daily', category: 'digital', description: 'A shared portal where members of The Michigan Daily’s Web Team submit photos of one another, follow team standings, and revisit past snipes.', tags: ['UI/UX Design'] },
    { id: 'loop', hidden: true, comingSoon: true, title: 'Shai Skin', category: 'digital', description: 'A conceptual skincare brand with a butterfly-inspired identity, packaging and signage built around the idea of transformation.', tags: ['Brand Identity Design', 'Packaging Design', 'Signage Design'], overview: 'A conceptual skincare brand built around the idea of transformation.', sample: true },
    { id: 'shelf', hidden: true, comingSoon: true, title: 'Ripe Archive', category: 'digital', description: 'A playful sparkling juice brand inspired by seasonal fruit, designed across identity, packaging and advertising.', tags: ['Packaging Design', 'Visual Identity', 'Advertisement Design'], overview: 'A playful sparkling juice brand inspired by seasonal fruit.', sample: true },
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
  details: {projectType: 'Internal benchmarking dashboard', role: 'Designer', team: '2 Project Managers, 3 Software Analysts, 1 Designer', tools: ['Figma','Claude','Claude Code'], timeline: 'Nov–Dec 2026'},
  slug: 'campus-compass', headline: 'Aspect', name: 'Skills Benchmarking Dashboard',
  intro: 'Aspect, an AI-powered media platform, contracted our team to build a lightweight AI agent harness that aims to make Adobe After Effects easier for people new to motion design. To support this work, I designed an internal benchmarking dashboard that gives my team one shared place to test, store, grade, and compare the harness’s motion design skills, allowing us to determine which skills are improving and why.',
  question: 'How might a campus resource finder make the first step feel easier?',
  designSections: [{"text": "I chose my tools based on what each stage needed most. Early in the process, collaboration mattered most, so I kept the flat designs in Figma, where my team could easily view them and provide feedback. As the project progressed, I needed more flexibility, so I used Claude Code to help build a working prototype that I could rapidly test and refine."}, {"inputsTitle": "Starting inputs", "inputs": [{"label": "Wireframe", "text": "From my project manager", "src": "/assets/aspect-pm-wireframe.png", "alt": "Initial benchmark dashboard wireframe provided by my project manager, showing navigation, metrics, a skills table and run details."}, {"label": "UI references", "text": "Curated online", "src": "/assets/aspect-ui-references.webp", "alt": "Four dashboard designs in a two by two grid, used as references for layout, metric cards, charts and side navigation."}, {"label": "Aspect’s home page", "text": "Colors and visual style", "src": "/assets/aspect-home-page.webp", "alt": "Aspect’s home page, with the headline The AI studio for creative teams, pink buttons and a canvas of images and videos with teammates’ cursors."}, {"label": "Navigation flowchart", "text": "Pages, metrics, and flow", "src": "/assets/aspect-navigation-flowchart-original.png", "alt": "Flowchart of the original dashboard plan with four pages: Overview, Submit test, Evaluating and Video archive. Submit test runs from filling in a run card through four checks and feedback to a suggested new prompt."}]}, {"flow": {"link": "Deploy with Claude Code", "stages": [{"title": "Flat designs", "from": "Claude", "to": "Figma", "who": "My design + team feedback"}, {"title": "Working prototype", "from": "Test", "to": "Refine", "who": "My front end + an analyst’s back end"}]}}, {"title": "What happens if I click this?", "question": true, "text": "My first designs did not answer this question. While creating the flat designs in Figma, I had not accounted for whether a click opened a pop-up or a new page, and I only recognized these gaps when I went through the prototype. I then mapped every interaction and designed each page and pop-up a user could reach.", "frames": [{"label": "Skills Page (Before)", "src": "/assets/aspect-edit-skills-before.webp", "still": "/assets/aspect-edit-skills-before-still.webp", "alt": "Animation of the older blue dashboard. Clicking Edit skills leads to an empty page with a question mark, because no edit screen had been designed.", "preview": "Clicking Edit skills · Before", "start": "/assets/aspect-edit-skills-before-start.webp"}, {"label": "Skills Page (After)", "src": "/assets/aspect-edit-skills-after.webp", "still": "/assets/aspect-edit-skills-after-still.webp", "alt": "Animation of the current black dashboard. Clicking Edit skills opens a table where each skill’s name, description and tier can be edited.", "preview": "Clicking Edit skills · After", "start": "/assets/aspect-edit-skills-after-start.webp"}]}, {"title": "Shouldn’t I be able to do that?", "question": true, "text": "I gave Claude my starting inputs, including the navigation flowchart I had mapped out. However, when I went through the prototype as a user, I realized that it was missing several logical features: a recently deleted page, a way to edit test runs after uploading them, and an overview of recent activity from other users.", "frames": [{"label": "Recently deleted", "src": "/assets/aspect-recently-deleted.webp", "alt": "Recently deleted page with four videos, each showing the days left and buttons to restore it or delete it forever.", "preview": "Recently deleted"}, {"label": "Editing a test run", "src": "/assets/aspect-edit-run.webp", "alt": "Edit window for an uploaded test run with editable benchmark results, prompt and feedback.", "preview": "Editing a test run"}, {"label": "Recent activity", "src": "/assets/aspect-recent-activity.webp", "alt": "Recent activity page listing uploads, deletions, storyboards and new best runs by teammate.", "preview": "Recent activity"}]}, {"title": "Do I need to see this?", "question": true, "text": "The initial output included elements and text that caused visual clutter or did not serve a significant purpose. I reviewed these early in the process so that I could focus on what truly mattered: helping my team complete their tasks. In other areas, important information was missing, so I added details such as a one-line description for each tested skill to give my team more context as they navigate the dashboard.", "frames": [{"label": "Menu (Before)", "src": "/assets/aspect-menu-before.webp", "alt": "Older blue menu with a Benchmarks label and an empty checkbox beside each page name.", "preview": "Menu (Before)"}, {"label": "Menu (After)", "src": "/assets/aspect-menu-after.webp", "alt": "Current black menu with an icon for each page and no checkboxes or label.", "preview": "Menu (After)"}, {"label": "Skills (No Descriptions)", "src": "/assets/aspect-skills-without-descriptions.webp", "alt": "List of skills showing only their names.", "preview": "Skills (No Descriptions)"}, {"label": "Skills (With Descriptions)", "src": "/assets/aspect-skills-with-descriptions.webp", "alt": "The same list with a short description under each skill name.", "preview": "Skills (With Descriptions)"}]}, {"title": "Does this fit how we work?", "question": true, "text": "Because the analysts on my team were the target users, I asked for their feedback throughout the design process. The most important feedback came from one analyst, who pointed out that we already ran benchmarks locally. This completely changed the flow of the upload page: instead of running automated checks, it now allows the team to enter their own results. My teammates also identified smaller user experience details, which led me to replace the individual skill pills with a drop-down menu and add a hover effect to the videos in the archive.", "frames": [{"label": "Upload Page (Before)", "src": "/assets/aspect-upload-page-before.webp", "alt": "Recording of the older upload page. The form is filled in, then clicking Submit and run benchmarks opens an Automated checks page with completion, fidelity and editability results.", "preview": "Upload Page (Before)", "still": "/assets/aspect-upload-page-before-still.webp", "start": "/assets/aspect-upload-page-before-start.webp"}, {"label": "Upload Page (After)", "src": "/assets/aspect-upload-page-after.webp", "alt": "Recording of the current upload page. The run details are filled in, then the completion, editability, fidelity and quality results are entered by hand. Each one appears in the What gets recorded panel.", "preview": "Upload Page (After)", "still": "/assets/aspect-upload-page-after-still.webp", "start": "/assets/aspect-upload-page-after-start.webp"}]}, {"title": "Design principles", "principles": [{"title": "Shapes show what a click does", "text": "I used pill shapes for single-click buttons, and rectangles for search bars and drop-downs that offer multiple or open-ended choices.", "image": {"src": "/assets/aspect-rule-shapes.webp", "alt": "Pill-shaped Cancel and Export CSV buttons above two rectangular drop-downs, Skill and Level.", "width": 249, "height": 92}}, {"title": "Color carries meaning", "text": "Each color serves a purpose. Green confirms, red warns, and black marks the current selection and the main action on a page, while gray keeps secondary information subtle.", "image": {"src": "/assets/aspect-rule-colors.webp", "alt": "Green check and Best tags, a red X tag and Delete button, a black Review run button and a gray skill tag.", "width": 249, "height": 92}}, {"title": "Tables are dense on purpose", "text": "Opening each run to find key details would have added friction. I kept this information visible in the tables instead, choosing a denser layout that supports skimming and tracking.", "image": {"src": "/assets/aspect-rule-table.webp", "alt": "Table of seven sample test runs showing the level, results, quality score, token cost and date of each one.", "width": 2224, "height": 980, "preview": "All runs table"}}]}],
  backgroundSections: [{"text": "A dashboard was not part of the original scope. However, as we tested more skills, our videos, prompts, token costs, and quality scores became scattered across separate tools, which made it difficult to organize test runs, compare results, and refine each skill. We decided to build a shared workspace where we could evaluate results, track improvements, and identify the best version of each skill."}, {"beforeAfter": {"Before": ["Files for each test were scattered across the drive", "It was unclear which skills had been tested, or how often", "Feedback did not carry over into the next test", "There was no clear way to identify the best run", "Motion design terms were unfamiliar to some of the team", "There was no standard way to record a test’s details"], "After": ["Each run’s files and results are saved together", "Tested skills, frequency, and levels are visible at a glance", "Feedback turns into an improved prompt for the next run", "The best run is tracked for each skill and level", "Plain-language descriptions explain each skill", "One guided upload covers single, combined, and storyboard tests"]}, "takeaway": {"lead": "The impact", "text": "the team spends less time searching for runs and skills, makes decisions based on comparable data, and can continue work where someone else left off."}}],
  questions: ['What did students look for when they needed a resource?', 'Which details helped someone decide where to go?', 'How could a resource finder support different access needs?'],
  direction: 'The placeholder flow started with a broad category, narrowed the options, and left space for practical information. These were early design possibilities rather than validated decisions.',
  principles: [{title:'Starting with a need',body:'The proposed approach began with broad categories rather than requiring someone to know the name of a place.'},{title:'Providing useful context',body:'The proposed layout left room for location, access information, and accurate resource details.'},{title:'Clarifying the next step',body:'Each placeholder resource had one understandable action to continue.'}],
  flow: ['Chose a category','Explored resources','Planned a next step'],
  concept: 'The placeholder screen paired a campus-inspired map with category shortcuts. The demo contained no real resource listings or navigation data.',
  headlines: {
   background: 'Why build a dashboard?',
   'design-workflow': 'The right tool for each stage',
   'design-iterations': 'Questions I asked as a user',
   'design-rationale': 'Rules that keep it predictable',
   product: 'One shared place to test and compare skills',
   learnings: 'What designing the dashboard taught me'
  },
  learnings: [
   {title: 'Static screens hide most of the design', points: [
    {lead: 'A frame shows how a page looks, not what happens when you click.', text: 'Walking through every flow helped me recognize states I had not yet designed, such as editing a run, an empty archive, or a page that is still loading.'},
    {lead: 'Real content breaks the “perfect” layout.', text: 'Long prompts, two-line titles, and slow-loading videos caused flicker and overflow that did not appear with placeholder content.'}
   ]},
   {title: 'Design depends on how the data works', points: [
    {lead: 'The data decides which screens people need.', text: 'Two runs can only be compared fairly if they test the same skills at the same level. For this reason, the comparison step appears only when there is an earlier run to compare against.'},
    {lead: 'Missing information deserves a clear design too.', text: 'I learned not to assume that every run will arrive with complete data. A skipped field shows a dash, “None added,” or a note on what to add, so that a blank never looks like a mistake.'}
   ]},
   {title: 'Building a product takes constant collaboration', points: [
    {lead: 'Know which changes are yours.', text: 'While I could safely adjust the layout and display on my own, more involved changes required close collaboration with the analyst who worked on the dashboard’s database. Communicating about our pushes and pulling the latest changes first prevented us from overwriting each other’s work.'},
    {lead: 'The people using it see what I cannot.', text: 'To my teammates, the test run cards resembled video players, and some of the motion design terms were unfamiliar. Their feedback led to clearer cards and plain-language descriptions.'}
   ]}
  ],
  reflection: 'The placeholder concept still needed verified resource content, conversations with students, accessibility evaluation, and testing of the proposed flow. No research, usability results, or outcomes were claimed.'
 },
 library: {
  // Leave a detail as null until it is confirmed; the page then says "To be added".
  details: {role: 'Designer', team: 'Solo', tools: ['Adobe Illustrator'], timeline: 'Sep–Nov 2026'},
  slug: 'library-symbols', name: 'Library Symbol System',
  intro: 'For ARTDES 211, I designed a cohesive visual symbol system for Millburn Library. The collection includes 20 symbols that identify the library’s spaces and resources, guide visitors through the building, and communicate behavioral expectations.',
  headlines: {background: 'Why design a symbol system?', research: 'Understanding the space', 'design-iterations': 'From sketches to symbols', 'design-rationale': 'A shared visual language', product: 'The complete collection', learnings: 'Looking back and ahead'},
  background: {
   text: 'Even as a student who visited Millburn Library frequently, I was once told that I could not talk in an area that I did not know was a quiet zone. There were no signs indicating this, and very few throughout the library that communicated behavioral expectations. While the library’s local nature and smaller size may make signs seem less necessary, the experience led me to question what newer students and visitors, unfamiliar with both the physical space and its culture, would have difficulty locating or understanding.',
   columns: [
    ['Problem', [['Navigating the space', 'Visitors have difficulty locating unfamiliar spaces and resources.'], ['Understanding the culture', 'Visitors are often left to interpret unwritten rules, such as where to socialize or remain quiet.']]],
    ['Objective', [['Simplifying navigation', 'Make unfamiliar spaces and resources easier to locate.'], ['Clarifying expectations', 'Make unwritten rules and expectations easier to understand.']]]
   ],
   takeaway: {lead: 'The goal', text: 'replace uncertainty with confidence when visiting the library.'}
  },
  research: [
   {title: 'Physical layout', text: 'I obtained official floor plans from Millburn Library, which allowed me to identify its spaces, facilities, and resources.'},
   {title: 'Personal experience', text: 'I also drew from my frequent visits throughout high school to identify the library’s cultural and behavioral expectations.',
    images: [
     {src: '/assets/library/photo-main-floor.webp', height: 1500, label: 'Study carrels', alt: 'The main floor of Millburn Library from the spiral staircase, with bookshelves, public computers, printers, and individual study carrels.'},
     {src: '/assets/library/photo-window-seating.webp', height: 1500, label: 'Window seating', alt: 'Blue armchairs and small tables along tall windows, across from a row of study carrels.'},
     {src: '/assets/library/photo-group-tables.webp', height: 1500, label: 'Group tables', alt: 'Shared tables and a curved patterned sofa in a glass-walled room that opens onto the main floor.'}
    ],
    credit: {label: 'Millburn Library', href: 'https://millburnlibrary.org/'}},
   {title: 'Identifying the symbols', text: 'Based on this research, I identified which symbols visitors would expect to find in a library, and which would be helpful in making the space easier to navigate and understand. I then organized this initial list into three functional categories.',
    lists: [
     {title: 'Zone identifiers', text: 'Identify spaces and activity zones.', items: ['Collaborative area', 'No talking area', 'Study room', 'Children’s area', 'Food / drink', 'Auditorium', 'Gallery']},
     {title: 'Amenities / resources', text: 'Identify resources and facilities.', items: ['Printer / copier', 'Bathrooms', 'Water fountain', 'Information desk', 'Circulation desk', 'Computer station']},
     {title: 'Navigation', text: 'Support wayfinding and accessibility.', items: ['Arrows', 'Elevator', 'Stairs', 'Emergency exit', '“You are here” marker', 'Wheelchair accessibility', 'Ramp']}
    ]}
  ],
  iterations: [
   {title: 'Sketching', text: 'I started in my sketchbook because it gave me the most flexibility to freely explore ideas. For many of the symbols, I sketched multiple visual interpretations of the same concept, experimenting with different forms, compositions, and levels of abstraction.',
    columns: 3,
    phoneColumns: 2,
    images: [
     {src: '/assets/library/sketches-1.webp', width: 1500, height: 2000, label: 'Sketches, first page', alt: 'Pencil sketches of people talking, people studying together, computers on a divided desk, and food and drinks.'},
     {src: '/assets/library/sketches-2.webp', width: 1500, height: 2000, label: 'Sketches, second page', alt: 'Pencil sketches of children, bathroom figures, an information desk, a printer, water fountains, location markers, drinks, and a book.'}
    ]},
   {title: 'Exploring styles', text: 'After sketching, I looked at existing symbols online to explore different visual styles, including solid shapes, lines, and combinations of the two. This helped me identify which styles I could experiment with throughout the collection.',
    examples: [
     {src: '/assets/library/style-solid.webp', label: 'Solid', alt: 'A desktop computer with a solid black frame and stand around an open screen.'},
     {src: '/assets/library/style-lines.webp', label: 'Lines', alt: 'The same computer drawn with lines only.'},
     {src: '/assets/library/style-mixed.webp', label: 'Mixed', alt: 'The same computer in solid black, with a white line drawn around the screen.'}
    ]},
   {title: 'Creating variations', text: 'Building on my sketches and these styles, I developed multiple variations of each symbol in Adobe Illustrator, adjusting shape, composition, and visual weight. I considered how much information was necessary to communicate each intended meaning without introducing unnecessary visual complexity.',
    images: [
     {src: '/assets/library/variations-computer-station.webp', width: 736, height: 612, label: 'Computer station variations', alt: 'Five single computers above two rows of three computers on a divided desk, one with bold shapes and one with thin outlines.'},
     {src: '/assets/library/variations-circulation-desk.webp', width: 736, height: 612, label: 'Circulation desk variations', alt: 'Six versions of an open or closed book with an information badge, with solid and outlined badges.'},
     {src: '/assets/library/variations-collaborative-area.webp', width: 736, height: 612, label: 'Collaborative area variations', alt: 'Five versions of two people talking, with round and square speech bubbles that are solid or outlined.'},
     {src: '/assets/library/variations-study-room.webp', width: 736, height: 612, label: 'Study room variations', alt: 'Two people working on laptops, seated at a shared table in one version and with laptops on their laps in the other.'},
     {src: '/assets/library/variations-you-are-here.webp', width: 736, height: 612, label: '“You are here” marker variations', alt: 'Three markers with a person inside: a map pin, a circle with an arrow, and a circle above a small triangle.'},
     {src: '/assets/library/variations-childrens-area.webp', width: 736, height: 612, label: 'Children’s area variations', alt: 'Four versions of two children side by side, with two hairstyles, each solid and outlined.'}
    ]},
   {title: 'Refining through feedback', text: 'Informal feedback from peers helped me identify which variations were recognizable and visually pleasing. For example, I initially kept the speech bubbles in the collaborative area symbol separate. However, a peer suggested overlapping them to communicate the flow of a single conversation. Through repeated iterations, I worked to balance these qualities with simplicity and consistency.',
    examples: [
     {src: '/assets/library/feedback-separate.webp', label: 'Separate', alt: 'Two people with two solid speech bubbles that do not touch.'},
     {src: '/assets/library/feedback-overlapping.webp', label: 'Overlapping', alt: 'The same two people with solid speech bubbles that overlap.'},
     {src: '/assets/library/feedback-final.webp', label: 'Final', alt: 'The final symbol: two people with overlapping outlined speech bubbles that contain dots.'}
    ]}
  ],
  decisions: [
   {title: 'Familiar conventions', text: 'Symbols such as no talking and wheelchair accessibility draw from established visual conventions, which minimizes the amount of interpretation required from visitors.', image: 'decision-conventions', alt: 'The no talking symbol, a speaker crossed out in red, beside the blue wheelchair accessible symbol.'},
   {title: 'Geometric shapes', text: 'I built the symbols from simple shapes with softened corners. Even the figures are reduced to circles, triangles, and rounded forms.', image: 'decision-shapes', alt: 'The children’s area symbol beside the bathroom symbol, both made of simple rounded shapes.'},
   {title: 'Consistent forms', text: 'I repeated the same forms, proportions, and line weights across the collection. For example, the same figures appear in both the collaborative area and elevator symbols.', image: 'decision-forms', alt: 'The collaborative area symbol beside the elevator symbol, which use the same figures.'},
   {title: 'Visual simplicity', text: 'I included only the details needed to identify each space or resource, such as the study room’s laptops and the information desk’s ID card.', image: 'decision-simplicity', alt: 'The study room symbol, two people working on laptops, beside the information desk symbol, an ID card with an information badge.'},
   {title: 'Intentional use of color', text: 'While most of the symbols are black, color is reserved for specific meanings. Red indicates prohibition, green indicates permission, and blue indicates accessibility.', image: 'decision-color', alt: 'The no food symbol, crossed out in red, beside the drinks allowed symbol in a green circle.'}
  ],
  // Each symbol is [file name in assets/library, description for screen readers].
  symbols: [
   {title: 'Zone identifiers', items: [['group-study', 'Collaborative area: two people talking'], ['quiet-study', 'No talking area: a speaker crossed out in red'], ['study-room', 'Study Room 01: two people working on laptops'], ['childrens-room', 'Kids’ Room: two children side by side'], ['no-food', 'No food: a burger and drinks crossed out in red'], ['drinks-allowed', 'Drinks allowed: three closed bottles inside a green circle'], ['auditorium', 'Auditorium: a speaker at a podium on a curtained stage'], ['gallery', 'Gallery: three framed pictures']]},
   {title: 'Amenities / resources', items: [['printer', 'Printer and copier'], ['bathroom', 'Bathroom: two standing figures'], ['water-fountain', 'Water fountain: a drop of water above a full glass'], ['information-desk', 'Information Desk: a card with an information badge'], ['circulation-desk', 'Circulation Desk: an open book with an information badge'], ['computer-station', 'Computer station: three computers on a divided desk']]},
   {title: 'Navigation', items: [['elevator', 'Elevator, with arrows up and down'], ['stairs', 'Stairs, with arrows up and down'], ['emergency-exit', 'Emergency exit: a person running through a door toward an arrow'], ['you-are-here', '“You are here” marker'], ['wheelchair-accessible', 'Wheelchair accessible'], ['ramp', 'Wheelchair ramp']]}
  ],
  invertedTitle: 'Inverted versions',
  invertedIntro: 'I also designed an inverted version of each symbol, allowing the system to adapt to both light and dark backgrounds.',
  signsTitle: 'Symbols in context',
  signsIntro: 'These mockups explore how the symbols could communicate behavioral expectations, facilities, and rooms throughout the library.',
  // The first mockup is shown large, with the others side by side below it.
  signs: [['sign-table', 'Behavioral expectations', 'Mockup of a clear table sign showing the no food symbol above the drinks allowed symbol.', 1389], ['sign-bathroom', 'Facility identification', 'Mockup of a black wall sign with the Bathroom symbol in white.', 1333], ['sign-study-room', 'Room identification', 'Mockup of a clear wall plaque with the Study Room 01 symbol.', 1391]],
  learnings: [
   {title: 'What I learned', points: [
    {lead: 'Simplicity is intentional.', text: 'Designing each symbol required me to carefully consider which visual details were essential and which could be removed.'},
    {lead: 'A system extends beyond the individual symbol.', text: 'Each symbol needed to work independently while contributing to a cohesive collection.'},
    {lead: 'Familiarity and originality can coexist.', text: 'I learned that established visual conventions can inform, rather than limit, creative decisions.'}
   ]},
   {title: 'Future opportunities', points: [
    {lead: 'User testing.', text: 'I would evaluate how effectively first-time visitors interpret the symbols.'},
    {lead: 'Floor plan directory.', text: 'I would integrate the symbols into a visual map of the library.'},
    {lead: 'Physical implementation.', text: 'Beyond the symbols themselves, I would explore signage materials, dimensions, and placement throughout the library.'}
   ]}
  ],
  // Sections still to be written. Each shows its name in the menu and a short note on the page.
  outline: [['background', 'Background'], ['research', 'Research'], ['design-iterations', 'Iterations'], ['design-rationale', 'Design Decisions'], ['product', 'Final Symbols'], ['learnings', 'Reflection']]
 },
 snipes: {
  details: {role: 'Designer', team: '2 Designers', tools: ['Figma', 'Claude', 'Claude Design'], timeline: 'Oct–Dec 2026'},
  slug: 'web-snipes-portal', name: 'Web Snipes Portal',
  intro: 'I collaborated with another designer to create a portal for Web Snipes, a game in which members of The Michigan Daily’s Web Team photograph, or “snipe,” one another to earn points for their teams. The portal brings the game into one place, where members can submit snipes, follow the leaderboard, and look back through a shared gallery.',
  headlines: {background: 'Why design a portal?'},
  background: {
   text: 'When we began this project, Web Snipes took place in a Slack channel. Members posted their photographs, and an automated tool replied with the number of times each person had sniped or been sniped. While the channel made it easy to share a photograph, every snipe and score became part of one continuous conversation, which made it difficult to revisit past semesters, compare results, and manage the game.',
   columns: [
    ['Problem', [['Finding information', 'Members have no organized way to browse past semesters and leaderboard status.'], ['Managing the game', 'Administrators rely on different platforms to organize teams, points, seasons, and rules.']]],
    ['Objective', [['Organizing the archive', 'Allow members to filter snipes, view their own in a single place, and keep up with other members’ activity.'], ['Simplifying administration', 'Allow administrators to manage every part of the game in one place.']]]
   ],
   takeaway: {lead: 'The goal', text: 'turn a message channel into a shared experience that is easy to follow, enjoy, and manage.'}
  },
  outline: [['background', 'Background'], ['research', 'Research'], ['design-iterations', 'Iterations'], ['design-rationale', 'Design Decisions'], ['product', 'Product'], ['learnings', 'Reflection']]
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
