// Content for the main site, in display order. Logos live in /public/logos.
// Entries are the original site copy, moved here from app/page.tsx.

/** monogram: letter shown when there is no logo; defaults to the first letter of name. */
export type ExperienceItem = { logo?: string; monogram?: string; name: string; year: string; role: string; location: string };
type ProgramItem = { logo?: string; name: string; program: string; year: string; location: string };
export type Project = { name: string; desc: string; tags: string[]; link: string };
export type ContactLink = { label: string; value: string; action: string; href: string };

export const PROFILE = {
  name: 'Jared Alonzo',
  location: 'Washington, DC',
  bio: [
    "Welcome. You can call me Chapis. I’m a first-generation Guatemalan-American from Cincinnati, Ohio. I am currently based in Washington, DC.",
    "I am passionate about Traveling, Gastronomy, Pedagogy and Sports. I am a Cincinnati Bengals, Ohio State Buckeyes, Liverpool FC and Denver Nuggets fan.",
    "Currently studying Computer Science and Engineering + Theoretical Mathematics at The Ohio State University, with a minor in Education.",
    "I am always excited to connect. Feel free to reach out."
  ],
  cta: { label: 'Schedule a call', href: 'https://cal.com/alonzoji' },
};

export const WORK: ExperienceItem[] = [
  { logo: '/logos/stealth_ai_startup_logo.jpeg', name: 'Stealth AI Startup', year: '2025–Present', role: 'Building Applied AI & Product', location: 'San Francisco, CA' },
  { logo: '/logos/autodesk_logo.jpeg', name: 'Autodesk', year: '2026', role: 'Associate Product Manager Intern', location: 'San Francisco, CA' },
  { logo: '/logos/capital_one_logo.jpeg', name: 'Capital One', year: '2025', role: 'Associate Product Manager Intern', location: 'McLean, VA' },
  { logo: '/logos/capital_one_logo.jpeg', name: 'Capital One', year: '2024', role: 'Software Engineer Intern', location: 'McLean, VA' },
  { logo: '/logos/procter_and_gamble_logo.jpeg', name: 'Procter & Gamble', year: '2023', role: 'Software Engineer Intern', location: 'Cincinnati, OH' },
  { logo: '/logos/procter_and_gamble_logo.jpeg', name: 'Procter & Gamble', year: '2022', role: 'Software Engineer Intern', location: 'Cincinnati, OH' },
];

export const RESEARCH: ExperienceItem[] = [
  { logo: '/logos/brown_university_logo.jpeg', name: 'Brown University', year: '2025–Present', role: 'Undergraduate Research Assistant', location: 'Providence, RI' },
  { logo: '/logos/ohio_state_logo.jpeg', name: 'The Ohio State University', year: '2023–2025', role: 'Undergraduate Research Assistant', location: 'Columbus, OH' },
  { logo: '/logos/university_of_cincinnati_logo.jpeg', name: 'University of Cincinnati', year: '2022–2023', role: 'High School Research Assistant', location: 'Cincinnati, OH' },
];

export const TEACHING: ExperienceItem[] = [
  { logo: '/logos/teach_for_america_logo.jpeg', name: 'Teach For America', year: '2026–Present', role: 'Math Tutor (6th Grade Math)', location: 'Harlingen, TX' },
  { logo: '/logos/ohio_state_logo.jpeg', name: 'The Ohio State University', year: '2025–Present', role: 'Head Teaching Assistant (CSE 5242)', location: 'Columbus, OH' },
  { logo: '/logos/ohio_state_logo.jpeg', name: 'The Ohio State University', year: '2024–2025', role: 'Undergraduate Teaching Assistant (CSE 2321)', location: 'Columbus, OH' },
  { logo: '/logos/princeton_high_school_logo.jpeg', name: 'Princeton High School', year: '2022–2023', role: 'Math Tutor (ESL)', location: 'Cincinnati, OH' },
];

export const INVOLVEMENT: ExperienceItem[] = [
  { logo: '/logos/collide_capital_logo.jpeg', name: 'Collide Capital', year: '2026–Present', role: 'Campus Scout', location: 'New York, NY' },
  { logo: '/logos/notable_capital_logo.jpeg', name: 'Notable Capital', year: '2026', role: 'NextGen AI Fellowship', location: 'Menlo Park, CA' },
  { logo: '/logos/8vc_logo.jpeg', name: '8VC', year: '2026', role: '8VC Fellow', location: 'Austin, TX' },
  { logo: '/logos/mlt_logo.jpeg', name: 'Management Leadership for Tomorrow', year: '2024–Present', role: '2027 Career Prep Fellow', location: 'Bethesda, MD' },
  { logo: '/logos/seousa_logo.jpeg', name: 'Sponsors for Educational Opportunity', year: '2025', role: 'Tech Developer', location: 'New York, NY' },
  { logo: '/logos/colorstack_logo.jpeg', name: 'ColorStack', year: '2023–Present', role: 'Member', location: 'New York, NY' },
  { logo: '/logos/bill__melinda_gates_foundation_logo.jpeg', name: 'Gates Foundation', year: '2023–Present', role: 'Gates Scholar', location: 'Washington, DC' },
  { logo: '/logos/horatio_alger_association_logo.jpeg', name: 'Horatio Alger Association', year: '2022–Present', role: 'State Scholar', location: 'Washington, DC' },
];

const PROGRAMS_RAW: ProgramItem[] = [
  { logo: '/logos/jpmorganchase_logo.jpeg', name: 'JPMorganChase', program: 'Code for Good Hackathon', year: '2025', location: 'Columbus, OH' },
  { logo: '/logos/bloomberg_logo.jpeg', name: 'Bloomberg', program: 'Decoded: Data at Bloomberg', year: '2025', location: 'Princeton, NJ' },
  { logo: '/logos/deloitte_logo.jpeg', name: 'Deloitte', program: 'Leadership Allyship & Mentorship Program', year: '2025', location: 'Dallas, TX' },
  { logo: '/logos/uber_logo.jpeg', name: 'Uber', program: 'Career Prep Fellowship', year: '2024', location: 'San Francisco, CA' },
  { logo: '/logos/procter_and_gamble_logo.jpeg', name: 'Procter & Gamble', program: 'Standout Emerging Leaders Camp', year: '2024', location: 'Cincinnati, OH' },
  { logo: '/logos/nvidia_logo.jpeg', name: 'NVIDIA', program: 'Summer Bridge Program', year: '2024', location: 'Santa Clara, CA' },
  { logo: '/logos/rsm_logo.jpeg', name: 'RSM US LLP', program: 'RSM Excellence Academy', year: '2024', location: 'Chicago, IL' },
  { logo: '/logos/accenture_logo.jpeg', name: 'Accenture', program: 'Elevate to Innovate Externship', year: '2024', location: 'Chicago, IL' },
  { logo: '/logos/capital_one_logo.jpeg', name: 'Capital One', program: 'First-Gen Focus', year: '2024', location: 'McLean, VA' },
  { logo: '/logos/hrt_logo.jpeg', name: 'Hudson River Trading', program: 'Inside HRT', year: '2024', location: 'New York, NY' },
  { logo: '/logos/google_logo.jpeg', name: 'Google', program: 'Latinx Student Leadership Summit', year: '2024', location: 'Chicago, IL' },
];

/** Programs shown with the program as the title and the company underneath. */
export const PROGRAMS: ExperienceItem[] = PROGRAMS_RAW.map(p => ({
  logo: p.logo,
  monogram: p.name.charAt(0),
  name: p.program,
  year: p.year,
  role: p.name,
  location: p.location,
}));

export const PROJECTS: Project[] = [
  { name: 'StackSense', desc: "Open-source cost monitoring for LLM apps. It tracks the cost, tokens and latency of every call across 39 AI providers, runs on your own database and tells you what to cut.", tags: ['Python', 'LLM observability', 'Open source'], link: 'https://stacksense.xyz/' },
  { name: 'Stora', desc: "Ships iOS and Android apps to the App Store and Google Play straight from a GitHub repo. Agents handle compliance checks, screenshots, store listings and submission.", tags: ['AI agents', 'MCP', 'GitHub Actions'], link: 'https://www.stora.sh/' },
  { name: 'Goatola', desc: "A personal Mac app that replaces Granola. It records calls without a bot, transcribes them on the Mac and uses the AI model you pick to turn rough notes into clean ones.", tags: ['Swift', 'SwiftUI', 'Core Audio', 'SQLite', 'MCP'], link: 'https://github.com/AlonzoJI/goatola' },
  { name: 'EV Adoption Modeling, Station1', desc: "Modeled US and China electric vehicle adoption under four climate policy scenarios in GCAM, calibrated on 20 years of sales, fuel cost and emissions data against IEA benchmarks.", tags: ['GCAM', 'Python', 'R'], link: 'https://www.station1.org/projects' },
  { name: 'Hue: AI Language Coach', desc: "An AI speaking coach for English learners. Hold a one-on-one conversation and get scored on fluency, on the web or in the iOS app.", tags: ['React', 'TypeScript', 'Vite', 'Supabase', 'Gemini', 'Swift'], link: 'https://hue-teal.vercel.app/' },
  { name: 'SWF Impact Platform, JPMorgan Code for Good', desc: "Won JPMorgan Chase's Code for Good hackathon with a platform that shows donors how the Sturge-Weber Foundation spends every dollar they give.", tags: ['PostgreSQL', 'Express', 'React', 'Node.js', 'TypeScript', 'Prisma', 'Supabase', 'OpenAI'], link: 'https://github.com/cfgcolumbus26/Team-6' },
  { name: 'QuikChek', desc: "A news and fact-checking app for Gen Z. It checks TikTok links in real time by transcribing the audio and comparing the claims across multiple sources.", tags: ['React', 'Express', 'PostgreSQL', 'Gemini', 'Whisper'], link: 'https://quik-chek.vercel.app' },
  { name: 'SkillBridge', desc: "A command-line tool that reviews your résumé and writes a new one. It reads PDF or Word files, drafts impact bullets with GPT and outputs LaTeX.", tags: ['Node.js', 'OpenAI API', 'LaTeX'], link: 'https://github.com/AlonzoJI/SkillBridge' },
  { name: 'NetPay', desc: "A Rails app for splitting trip costs. It tracks who came and what each person spent, then works out the fewest payments needed to settle up.", tags: ['Rails 8', 'Hotwire', 'Tailwind CSS', 'SQLite'], link: 'https://github.com/cse3901-osu-2026sp-910/hexcode_final_project' },
  { name: 'Curriculum Visualization', desc: "An interactive map of the four-year Ohio State CSE curriculum. Hover over a course to highlight every prerequisite and every course it unlocks across all eight semesters.", tags: ['JavaScript', 'Graph traversal'], link: 'https://github.com/cse3901-osu-2026sp-910/hexcode_vis' },
  { name: 'Java Projects, Ohio State Software 1 & 2', desc: "Coursework from Ohio State's Software 1 and 2 sequence: a parser for a small programming language, an RSS aggregator, a tag cloud generator, and maps, sets and sorting built from scratch with JUnit tests.", tags: ['Java', 'JUnit', 'Data structures'], link: 'https://github.com/AlonzoJI/JavaProject' },
];

/** Projects shown before "show more". The rest stay hidden until asked for. */
export const FEATURED_PROJECT_COUNT = 5;

export const CONTACT_INTRO = "If anything here resonated, the easiest way to connect is the link below. I read every message.";

export const CONTACT: ContactLink[] = [
  { label: "Schedule", value: "cal.com/alonzoji", action: "15-min intro", href: "https://cal.com/alonzoji" },
  { label: "LinkedIn", value: "jared-alonzo", action: "connect", href: "https://www.linkedin.com/in/jared-alonzo/" },
  { label: "GitHub", value: "AlonzoJI", action: "code", href: "https://github.com/AlonzoJI" },
  { label: "X", value: "@chapisalonzo", action: "read", href: "https://x.com/chapisalonzo" },
];

export const CLOSING_LINE = 'Thanks for stopping by.';
