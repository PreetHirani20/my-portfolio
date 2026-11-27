/* All site content and integration settings live here, so updates never touch layout code. */

window.SITE_CONFIG = {
  email: 'hiranipreet20@gmail.com',
  timezone: 'Asia/Kolkata',
  // Contact form delivery. Fill one in during the integrations step; with neither set, the form runs in preview mode.
  contact: {
    web3formsKey: '',        // free: https://web3forms.com (sends each message to your inbox)
    appsScriptUrl: 'https://script.google.com/macros/s/AKfycby7HvbChK3NM1g8zUBNVuZoOgGPT9_Rt2_t1aAVr-6mWa2qZOU24XpDCJf9ZmTWXiBW/exec'        // free: Google Apps Script web app (Sheet + email + optional Telegram)
  },
  // Meeting booking. Slots are offered in IST and shown in the visitor's own time zone.
  booking: {
    calUrl: 'https://cal.com/preethirani/30min',   // full calendar page on Cal.com (free)
    slotsIST: ['11:00', '15:30', '18:30'],
    days: 10,                // how many working days ahead to offer
    minutes: 30
  }
};

window.CASES = [
  {
    id: 'armor', kind: 'AI security', name: 'Agent Armor', line: 'Stops AI agents from being tricked.',
    problem: 'Agents that can call tools can be talked into leaking data or running destructive actions. Cloud guard APIs add latency, cost and another vendor in the data path.',
    shipped: 'Middleware that screens every prompt and tool call before it runs, using Llama Guard 3 on Ollama with NeMo Guardrails and role-based tool permissions. Attackers get routed to a honeypot with decoy data, and every decision is traced in Langfuse.',
    impact: [['<50 ms', 'added per request'], ['$0', 'API cost, fully local'], ['5', 'attack types caught']],
    img: 'assets/img/armor-dashboard.webp', w: 900, h: 404, alt: 'Agent Armor dashboard with 50 monitored events, 42 blocked threats and a feed of blocked requests', cap: 'Security view: 42 of 50 events blocked and routed to honeypots.',
    stack: 'Python · Ollama · Llama Guard 3 · NeMo Guardrails · Supabase · Langfuse',
    links: [['Code on GitHub ↗', 'https://github.com/PreetHirani20/agent-armor']]
  },
  {
    id: 'openenv', kind: 'Hackathon finalist', name: 'OpenEnv Logistics', line: 'A test track for AI freight dispatchers.',
    problem: 'LLMs are scored on static text, but dispatch is a daily trade-off between cost, speed and carbon, with cargo that spoils and ports that close.',
    shipped: 'A containerised reinforcement-learning environment. A FastAPI state machine simulates global freight with spoilage and disruptions; the agent answers in strict JSON and a grader scores each run from 0.0 to 1.0. Invented routes or invalid JSON are penalised.',
    impact: [['Finalist', 'Meta PyTorch OpenEnv Hackathon'], ['52,000+', 'participants'], ['30 min', 'adversarial grading runs survived']],
    img: 'assets/img/openenv-loop.webp', w: 900, h: 493, alt: 'Diagram of the loop: LLM agent, Pydantic validation, FastAPI state machine, new observation', cap: 'Every agent action is validated before it changes the world.',
    stack: 'Python · FastAPI · Docker · Pydantic · Gemini API',
    links: [['Code ↗', 'https://github.com/PreetHirani20/openenv-logistics'], ['Hugging Face ↗', 'https://huggingface.co/spaces/Preet20/openenv-logistics/tree/main']]
  },
  {
    id: 'truck', kind: 'Enterprise · Logistics', name: 'Truck Portal', line: 'Truck scheduling and tracking at Allcargo.',
    problem: 'Pickups and deliveries were scheduled and chased by hand, and slow queries held up the operations team.',
    shipped: 'Led delivery from build to UAT: Angular front end, .NET APIs, refactored SQL Server stored procedures and Azure DevOps CI/CD. Main technical contact for the business during UAT; onboarded 50+ transporters.',
    impact: [['40%', 'less scheduling time'], ['35%', 'faster queries'], ['25%', 'better on-time delivery']],
    img: 'assets/img/truck-dashboard.webp', w: 900, h: 410, alt: 'Trucking dashboard with pending pickups, deliveries and recent shipments', cap: 'Agent dashboard: pickups, deliveries and recent shipments.',
    stack: 'Angular · .NET · SQL Server · Azure DevOps',
    links: [['Live portal ↗', 'https://truckingportal.ecu360.com']], note: 'Login required'
  },
  {
    id: 'onboard', kind: 'Client · Edtech', name: 'Teacher Onboarding', line: 'A bio goes in, a finished profile comes out.',
    problem: 'An admin rewrote every new teacher’s bio or resume into five profile fields by hand, at 15 to 20 minutes each.',
    shipped: 'An n8n pipeline triggered by webhook: it branches on text or PDF, validates the content, has GPT-4.1 write the five fields, posts them back to the platform and alerts the admin on Telegram.',
    impact: [['~8 s', 'per profile'], ['0', 'manual steps'], ['1 tap', 'to approve']],
    stack: 'n8n · GPT-4.1 · OpenRouter · Webhooks · Telegram', links: [], note: 'Client work, code private'
  },
  {
    id: 'outreach', kind: 'Automation', name: 'Outreach Engine', line: 'Finds leads and writes the first email.',
    problem: 'Prospecting meant searching Google Maps, hunting for emails on each website and writing every email by hand.',
    shipped: 'An n8n and Apify pipeline that pulls leads from Google Maps, finds contact emails on their sites, qualifies each lead with AI and sends a personalised email through the Gmail API.',
    impact: [['10×', 'faster lead generation'], ['24/7', 'unattended'], ['0', 'manual prospecting']],
    stack: 'n8n · Apify · JavaScript · Google Sheets · Gmail API', links: []
  },
  {
    id: 'dropgen', kind: 'AI SaaS', name: 'DropGen AI', line: 'Product research for dropshippers.',
    problem: 'Dropshippers spend hours checking trends, finding suppliers and writing ads for each platform.',
    shipped: 'ML trend scoring on product data, plus Llama 3 70B on Groq to write product names, descriptions, ad scripts and budget splits for Meta and Google.',
    impact: [['~70%', 'less research time'], ['1–10', 'trend score per product'], ['2', 'ad platforms covered']],
    img: 'assets/img/dropgen-ui.webp', w: 900, h: 507, alt: 'DropGen assistant answering where to advertise a product', cap: 'The DropGen assistant answering a marketing question.',
    stack: 'Python · Llama 3 70B (Groq) · Pandas · Selenium · SQLite · GCP', links: []
  }
];

window.WRITING = [
  {
    title: 'Memory for Long-Running Agents: What to Keep and What to Forget', date: '2026-11-21', tag: 'Agent engineering · Part 2',
    dek: 'One AI, eight weeks of a shop’s email, five ways to remember. The best memory also kept what a customer asked to delete.',
    points: ['Five memory designs tested on the same eight weeks of messages.', 'Why “remember everything” fails once facts change.', 'Forgetting on request is a feature, not a bug.'],
    img: 'assets/img/medium-1.webp', url: 'https://medium.com/@hiranipreet20/memory-for-long-running-agents-what-to-keep-and-what-to-forget-2400ba675078'
  },
  {
    title: 'Getting AI Through the Architecture Review', date: '2026-11-03', tag: 'Deployment',
    dek: 'What IT and security teams check, and how to get a yes in days instead of months.',
    points: ['The questions every review board asks about AI.', 'Answering data, access and audit concerns up front.', 'A checklist to bring to the first meeting.'],
    img: 'assets/img/medium-2.webp', url: 'https://medium.com/@hiranipreet20/getting-ai-through-the-architecture-review-337368d63b30'
  },
  {
    title: 'Harness Engineering: Why the Same Model Performs Differently', date: '2026-10-25', tag: 'Agent engineering · Part 1',
    dek: 'Same model, same task: 32,000 tokens in one setup, 1.68 million in another.',
    points: ['The harness around a model matters as much as the model.', 'Where the extra tokens go.', 'Design choices that keep agents cheap and on task.'],
    img: 'assets/img/medium-3.webp', url: 'https://medium.com/@hiranipreet20/harness-engineering-why-the-same-model-performs-differently-in-different-agents-13adc847ac2d'
  },
  {
    title: 'RAG is for Answering, OKF is for Doing', date: '2026-08-30', tag: 'Memory',
    dek: 'Why search-style memory breaks once an AI has to do the job.',
    points: ['Retrieval answers questions; operations need structure.', 'Organising knowledge around tasks, not documents.'],
    img: 'assets/img/medium-4.webp', url: 'https://medium.com/@hiranipreet20/rag-is-for-answering-okf-is-for-doing-structuring-memory-for-ai-employees-9f1b7ce7b707'
  },
  {
    title: 'Model Armor: The Invisible Shield Protecting AI', date: '2026-02-15', tag: 'AI security',
    dek: 'How to put a safety layer around an AI before it meets the public.',
    points: ['Prompt injection and data leaks, explained simply.', 'Where guardrails sit in the request path.'],
    img: 'assets/img/medium-5.webp', url: 'https://medium.com/@hiranipreet20/model-armor-the-invisible-shield-protecting-ai-from-threats-68d8cdd11581'
  },
  {
    title: 'Context Rot: Why More Context Can Quietly Break LLMs', date: '2026-01-31', tag: 'LLM evaluation',
    dek: 'Giving an AI more to read can quietly make it worse.',
    points: ['Why long context dilutes attention.', 'Practical ways to keep prompts lean.'],
    img: 'assets/img/medium-6.webp', url: 'https://medium.com/@hiranipreet20/context-rot-why-more-context-can-quietly-break-large-language-models-f9f1e7dcca7f'
  }
];

/* LinkedIn has no free public feed, so posts are added here by hand: paste the post link and a one-line summary. */
window.POSTS = [
  { date: 'Oct 2026', title: 'So what does a Forward Deployed Engineer actually do?',
    hook: '“Forward Deployed Engineer” was a title almost nobody had heard of two years ago. Now companies are racing to hire for it.',
    summary: 'What the day looks like, what makes someone good at it, and why almost every AI company now needs one.',
    stats: { impressions: '52.9K', reactions: 77, comments: 24 },
    tags: ['#ForwardDeployedEngineering', '#AIEngineering', '#TechCareers'],
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7519662343379705857/' },
  { date: 'Nov 2026', title: 'Why I moved into a Forward Deployed Engineer role',
    hook: 'The reason I moved into a Forward Deployed Engineer role had very little to do with AI.',
    summary: 'What to expect (and not expect) in the role, and how developers can practise the non-code half before they switch.',
    stats: { impressions: '5.5K', reactions: 34, comments: 13 },
    tags: ['#ForwardDeployedEngineering', '#TechCareers', '#SoftwareEngineering'],
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7530117892437282816/' }
];

window.PATH = [
  ['Now', 'Forward Deployed AI Engineer', '', 'Building AI agents that run inside real companies.'],
  ['2025', 'Software Developer', 'Allcargo Logistics · Mumbai', 'Led delivery of the truck management portal.'],
  ['2024', 'Technical Intern', 'Erevbay · Mumbai', 'Automated 4+ internal workflows with RPA.'],
  ['2022–23', 'Software Development Intern', 'Techon Dater Systems · Udaipur', 'Full-stack web apps in React and Node.js.'],
  ['2022–25', 'B.Tech, Computer Science', 'NMIMS University · Mumbai', '']
];
