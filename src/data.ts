import type { Project, SkillGroup, BlogPost, Internship, Achievement, Photo } from './types';

export const skillGroups: SkillGroup[] = [
  { label: 'Languages', skills: ['Python', 'C', 'JavaScript', 'SQL', 'Bash'] },
  { label: 'AI / ML', skills: ['RAG', 'LLM Integration', 'NLP', 'Embeddings', 'Vector Search'] },
  { label: 'Web', skills: ['React', 'Node.js', 'Flask', 'FastAPI', 'MongoDB', 'MySQL', 'REST APIs'] },
  { label: 'Security', skills: ['Linux', 'Nmap', 'Wireshark', 'Burp Suite', 'MobSF', 'Docker', 'Git'] },
];

export const initialProjects: Project[] = [
  {
    id: 1,
    name: 'Internal Co-ordination Platform - EventOps',
    shortName: 'EventOps',
    emblem: 'eventops',
    description:
      'Full-stack event coordination platform with role-based access control across 5 permission levels and real-time collaboration via WebSockets. Integrated a Groq-powered AI assistant (LLaMA 3.3-70B) for natural language task creation, Kanban board management, and cross-channel messaging.',
    tags: ['React 18', 'Node.js', 'MongoDB', 'WebSockets', 'LLaMA 3.3'],
    featuredTags: ['React 18', 'LLaMA 3.3'],
    liveUrl: 'https://eventops-platform.onrender.com/',
    codeUrl: 'https://github.com/Jo-bins-u/EventOps',
  },
  {
    id: 2,
    name: 'AI Knowledge Chatbot',
    shortName: 'RAG Chatbot',
    emblem: 'chat',
    description:
      'A Retrieval-Augmented Generation (RAG) chatbot answering domain-specific queries from institutional website content and documents. Built the full pipeline — web scraping, text chunking, embedding generation and vector search — in Python.',
    tags: ['RAG', 'Python', 'FastAPI', 'Vector Search', 'NLP'],
    featuredTags: ['RAG'],
  },
  {
    id: 3,
    name: 'APKShield — Fake APK Detector',
    shortName: 'APKShield',
    emblem: 'shield',
    codeUrl: 'https://github.com/Jo-bins-u/APKShield',
    description:
      'Detects malicious Android APKs from their permissions, metadata and behaviour, combining MobSF scanning with rule-based and ML-assisted checks — about 85% accuracy across 50+ samples. Runs as a hardened Linux service (systemd sandboxing, least privilege, UFW, fail2ban) with SHA-256 file-integrity monitoring.',
    tags: ['Python', 'Flask', 'MobSF', 'Linux', 'Bash', 'ML'],
    featuredTags: ['ML'],
  },
  {
    id: 4,
    name: 'Embedded Linux HTTP Server',
    shortName: 'HTTP Server',
    emblem: 'chip',
    description:
      'A multi-threaded HTTP server written in C on raw POSIX sockets, serving static files plus /api/status and /api/config endpoints with mutex-protected shared state. Cross-compiled as a Buildroot package into a custom embedded root filesystem and tested end to end in QEMU.',
    tags: ['C', 'POSIX Sockets', 'pthreads', 'Buildroot', 'QEMU'],
    featuredTags: ['C'],
  },
  {
    id: 5,
    name: 'Daily Coding Challenge Dashboard',
    emblem: 'chart',
    codeUrl: 'https://github.com/Jo-bins-u/DailyCodingChallenge',
    shortName: 'Dashboard',
    description:
      'Role-based system for Students, Teachers, and Admins using Google Sheets as a backend. Web dashboard to analyze daily coding challenge statistics — tracking attempts and scores across 50+ test entries with HTML, JS, and Google Sheets integration.',
    tags: ['JavaScript', 'Google Sheets API', 'Dashboard', 'Role-based Auth'],
  },
];

export const initialBlogPosts: BlogPost[] = [
  {
    id: 1,
    title: 'How I built a RAG chatbot from scratch',
    category: 'AI/ML',
    date: 'Dec 2026',
    summary: 'Scraping, chunking, embeddings and vector search — the parts that make a chatbot answer from your own documents.',
    body: [
      'A plain language model only knows what it was trained on. Ask it about your university’s admission rules or a department’s timetable and it will either say it doesn’t know or, worse, make something up. I wanted a chatbot that answers from real institutional content — the website and its documents — so I built one with Retrieval-Augmented Generation (RAG).',
      '## The idea in one line',
      'Before the model answers, find the few passages from your own data that are most relevant to the question, and hand them to the model along with the question. The model writes the answer; your documents supply the facts.',
      '## 1. Collecting the content',
      'The first job was getting the text. I scraped the institutional website and pulled in the supporting documents, then cleaned everything: menus, footers and repeated boilerplate add nothing to an answer and only confuse retrieval later.',
      '## 2. Chunking',
      'Whole pages are too big to search well, so the text is split into smaller chunks. Chunk size is a real trade-off: too small and a chunk loses its context, too large and it drags in unrelated text. Splitting along natural boundaries like headings and paragraphs, with a little overlap between chunks, kept each piece readable on its own.',
      '## 3. Embeddings',
      'Each chunk is turned into an embedding — a list of numbers that captures what the text means, not just which words it uses. Two passages about fees end up close together even if one says "tuition" and the other says "fee structure".',
      '## 4. Vector search',
      'The embeddings go into a vector index. When a question comes in, it is embedded the same way, and the index returns the chunks whose vectors sit closest to it. Those chunks become the context for the answer.',
      '## 5. Answering',
      'The retrieved chunks and the question are placed into a prompt that tells the model to answer only from the context given, and to say so when the context doesn’t cover the question. That one instruction does a lot to stop confident made-up answers.',
      '## What I took away',
      '- Most answer quality comes from retrieval, not the model. If the right chunk isn’t found, nothing downstream can fix it.',
      '- Clean input beats clever prompts. Time spent stripping boilerplate paid off more than prompt tweaking.',
      '- "I don’t know" is a feature. A chatbot that admits gaps is one people can trust.',
    ],
  },
  {
    id: 2,
    title: 'APK analysis: what makes an app malicious?',
    category: 'Cybersecurity',
    date: 'Dec 2026',
    summary: 'What I look for when deciding whether an Android app is fake — and how APKShield checks it automatically.',
    body: [
      'Fake Android apps usually look exactly like the real thing: same name, same icon, sometimes the same screens. The difference is underneath. For APKShield, my fake-APK detection project, I had to answer a simple question in a way a program could repeat: what actually gives a malicious app away?',
      '## Permissions',
      'An APK has to declare what it wants access to. A torch app asking to read SMS messages, send texts, or read the contact list is asking for far more than it needs. Over-reaching permissions, especially combinations of them, are one of the strongest early signals.',
      '## Metadata',
      'Package names, signing certificates and version details tell you who built the app and whether it matches what it claims to be. A "banking app" signed with a throwaway certificate, or a package name that is one letter off the real one, is a red flag.',
      '## Behaviour',
      'Static details can be faked, so behaviour matters too: what the code tries to call, which network endpoints it contacts, and whether it hides or loads code at runtime.',
      '## How APKShield puts it together',
      'APKShield runs each APK through MobSF for a detailed scan, then scores the results with a mix of hand-written rules and ML-assisted checks on the extracted features. Across 50+ sample APKs it reached about 85% detection accuracy. Most of the work after the first version went into false positives — legitimate apps that look suspicious, like messaging apps that genuinely need SMS access.',
      '## Securing the scanner itself',
      'A tool that handles malware should not become a way in. APKShield runs as a Linux service sandboxed with systemd, under a least-privilege account, behind UFW and fail2ban. An inotify-driven pipeline records SHA-256 hashes of the files it watches, so any tampering is visible.',
      '## The short checklist',
      '- Does it ask for permissions its features don’t need?',
      '- Does the signer and package name match the real publisher?',
      '- Does it contact or load things it has no reason to?',
      'None of these alone proves an app is malicious. Together, they make a fake very hard to hide.',
    ],
  },
  {
    id: 3,
    title: 'My internship at Soften Technologies',
    category: 'Experience',
    date: 'Dec 2026',
    summary: 'Backend design, database schemas and secure APIs for a web app that real people use.',
    body: [
      'In April and May 2025 I interned as a full-stack web development intern at Soften Technologies in Kochi. It was my first time working on a production web application — software with real users, where a mistake is not just a failed assignment.',
      '## Designing the backend',
      'Most of my work was on the backend. I helped design its architecture with security in mind from the start, rather than added at the end: deciding what each part is allowed to do, what it trusts, and where checks happen.',
      '## Fixing the database',
      'I reworked the database schema to cut down repeated data. Storing the same information in several places wastes space, slows queries and, worst of all, lets copies drift out of sync. A cleaner schema made queries faster and the data more reliable.',
      '## Building the APIs',
      'I built REST APIs and the server-side logic behind them. Every input was validated before use, errors were handled deliberately instead of leaking stack traces, and secure coding practices kept the data consistent.',
      '## What I learned',
      '- Production code is read far more than it is written, so clarity matters.',
      '- Validation and error handling are not extras; they are most of what makes an API dependable.',
      '- A good schema prevents whole classes of bugs before any code runs.',
      'A year later I moved further into security with my cybersecurity AI internship at Cezen Technologies.',
    ],
  },
];

export const internships: Internship[] = [
  {
    role: 'Cybersecurity AI Intern',
    org: 'Cezen Technologies, Bengaluru',
    period: 'Apr – May 2026',
    summary:
      'Built and deployed an AI chatbot into the live workflow to triage tier-1 queries and cut response times. Ran vulnerability assessments and network-security analysis.',
    tags: ['AI chatbot', 'Nmap', 'Wireshark', 'Burp Suite', 'MobSF'],
  },
  {
    role: 'Full Stack Web Development Intern',
    org: 'Soften Technologies, Kochi',
    period: 'Apr – May 2025',
    summary:
      'Designed a secure backend and a leaner database schema for a production web app, and built its REST APIs with validation and careful error handling.',
    tags: ['Backend', 'REST APIs', 'Database design', 'Secure coding'],
  },
];

/** Co-curricular roles, shown in the About scroll (grouped by year). */
export const achievements: Achievement[] = [
  { year: '2024–25', role: 'Engineering Department Head', org: 'ACC — Association of Christian Christites' },
  { year: '2024–25', role: 'Media Volunteer', org: 'University Media, Kengeri' },
  { year: '2025–26', role: 'Campus Coordinator', org: 'ACC — Association of Christian Christites' },
  { year: '2025–26', role: 'Motions POC', org: 'University Media team, Kengeri' },
  { year: '2025–26', role: 'Publicity Head', org: 'Anvesha — campus fest' },
  { year: '2025–26', role: 'Publicity & Logistics Head', org: 'Magnovite — flagship campus fest (also on media)' },
  { year: '2025–26', role: 'Merit Scholarship', org: 'CHRIST University' },
  { year: '2025–26', role: 'Co-Curricular Scholarship', org: 'CHRIST University' },
  { year: '2026–27', role: 'Publicity & Overall Support', org: 'Anvesha — campus fest' },
];

export const aboutDetails = [
  { label: 'University', value: 'CHRIST (Deemed to be University), Bangalore - Kengeri' },
  { label: 'Degree', value: 'BTech CSE — AI/ML, Honours in Cybersecurity' },
  { label: 'CGPA', value: '8.9 / 10' },
  { label: 'Batch', value: '2023 – 2027' },
];

export const contactEmail = 'joyalbinsu0@gmail.com';
export const contactPhone = '+91 8547256322';
export const contactPhoneHref = '+918547256322';
export const linkedinUrl = 'https://www.linkedin.com/in/joyal-binsu';
export const githubUrl = 'https://github.com/Jo-bins-u';
export const githubUsername = 'Jo-bins-u';
export const resumeUrl = '/Joyal_Binsu_Resume.pdf';

/** Shown on the cover with a live dot. Leave empty ('') to hide it. */
export const availability = 'Open to AI/ML engineering roles & internships — 2027';

export const certifications = [
  { name: 'Machine Learning with Python', when: '2025' },
  { name: 'Networking Service — Infosys', when: '2025' },
];

/**
 * Photography & video. The section stays hidden until this list has photos.
 * Put the files in public/photos/ (WebP, about 1600px on the long side, works
 * best), then add one line per photo with its real width and height.
 */
export const photos: Photo[] = [
  // { src: '/photos/anvesha-stage.webp', width: 1600, height: 1067, alt: 'Stage lights at Anvesha 2026', caption: 'Anvesha 2026' },
];
/** Optional link to a showreel or your photo account (YouTube, Instagram, Drive…). Leave '' to hide. */
export const reelUrl = '';

/**
 * Visitor stats with GoatCounter (free, no cookies). Sign up at goatcounter.com,
 * pick a code (e.g. "joyalbinsu" → joyalbinsu.goatcounter.com) and put it here.
 * Leave '' to turn stats off.
 */
export const goatcounterCode = 'joyalbinsu';

/**
 * The contact form posts into this Google Form; replies show up in the form's
 * Responses tab (and its linked Sheet). Each field is the question's entry ID.
 */
export const googleForm = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSe1cO8P9IU7PieUqEQLFy3zmz9PcLltxF5ElaLmXdo0XCqiuA/formResponse',
  name: 'entry.1424864565',
  email: 'entry.1922106121',
  message: 'entry.123379878',
};
