import type { Project, SkillGroup, BlogPost, Internship, Achievement } from './types';

export const skillGroups: SkillGroup[] = [
  { label: 'Languages', skills: ['Python', 'C', 'Java', 'JavaScript', 'SQL'] },
  { label: 'AI / ML', skills: ['RAG', 'LLM Integration', 'Vector Search', 'Scikit-learn', 'FastAPI'] },
  { label: 'Web', skills: ['React.js', 'Node.js', 'MongoDB', 'HTML / CSS', 'REST APIs'] },
  { label: 'Security', skills: ['Linux Ops', 'Wireshark', 'MobSF', 'Nmap', 'Burp Suite', 'APK Analysis'] },
];

export const initialProjects: Project[] = [
  {
    id: 1,
    name: 'Internal Co-ordination Platform - EventOps',
    shortName: 'EventOps',
    description:
      'Full-stack event coordination platform with role-based access control and real-time collaboration via WebSockets. Integrated a Groq-powered AI assistant (LLaMA 3.3-70B) for natural language task creation, Kanban board management, and cross-channel messaging.',
    tags: ['React 18', 'Node.js', 'MongoDB', 'WebSockets', 'LLaMA 3.3'],
    featuredTags: ['React 18', 'LLaMA 3.3'],
    liveUrl: 'https://eventops-platform.onrender.com/',
  },
  {
    id: 2,
    name: 'AI Knowledge Chatbot',
    shortName: 'RAG Chatbot',
    description:
      'A Retrieval-Augmented Generation (RAG) chatbot answering domain-specific queries from institutional website data and documents. Built web scraping, text chunking, embedding generation, and vector search pipeline. Deployed locally using Python and FastAPI with a custom frontend.',
    tags: ['RAG', 'Python', 'FastAPI', 'Vector Search', 'NLP'],
    featuredTags: ['RAG'],
  },
  {
    id: 3,
    name: 'APKShield — Fake APK Detector',
    shortName: 'APKShield',
    description:
      'Cybersecurity system to detect malicious Android APK files by analyzing permissions, metadata, and behavioral indicators. ML-assisted analysis successfully detected anomalies across 50+ APK samples with reduced false positives through iterative testing.',
    tags: ['ML', 'Cybersecurity', 'MobSF', 'Android', 'Feature Extraction'],
    featuredTags: ['ML'],
  },
  {
    id: 4,
    name: 'Daily Coding Challenge Dashboard',
    shortName: 'Dashboard',
    description:
      'Role-based system for Students, Teachers, and Admins using Google Sheets as a backend. Web dashboard to analyze daily coding challenge statistics — tracking attempts and scores across 50+ test entries with HTML, JS, and Google Sheets integration.',
    tags: ['JavaScript', 'Google Sheets API', 'Dashboard', 'Role-based Auth'],
  },
];

export const initialBlogPosts: BlogPost[] = [
  { id: 1, title: 'How I built a RAG chatbot from scratch', category: 'AI/ML', date: 'Draft' },
  { id: 2, title: 'APK analysis: what makes an app malicious?', category: 'Cybersecurity', date: 'Draft' },
  { id: 3, title: 'My internship at Soften Technologies', category: 'Experience', date: 'Draft' },
];

export const internships: Internship[] = [
  {
    role: 'Cybersecurity AI Intern',
    org: 'Cezen Technologies',
    summary: 'Engineered an AI-powered chatbot for security operations.',
    tags: ['AI chatbot', 'Security operations'],
  },
  {
    role: 'Intern',
    org: 'Soften Technologies',
    summary: 'Built full-stack backend infrastructure.',
    tags: ['Backend', 'Full-stack'],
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
  { year: '2026–27', role: 'Publicity & Overall Support', org: 'Anvesha — campus fest' },
];

export const aboutDetails = [
  { label: 'University', value: 'CHRIST (Deemed to be University), Bangalore - Kengeri' },
  { label: 'Degree', value: 'BTech CSE — AI/ML' },
  { label: 'Batch', value: '2023 – 2027' },
];

export const contactEmail = 'joyalbinsu0@gmail.com';
export const contactPhone = '+91 8547256322';
export const contactPhoneHref = '+918547256322';
export const linkedinUrl = 'https://www.linkedin.com/in/joyal-binsu';
export const githubUrl = 'https://github.com/Jo-bins-u';
export const githubUsername = 'Jo-bins-u';
export const formspreeEndpoint = 'https://formspree.io/f/meeydded';
