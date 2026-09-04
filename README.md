# Joyal Binsu — Portfolio (React + TypeScript)

A single-page personal portfolio showcasing work in AI/ML, full-stack development, and cybersecurity — rebuilt from the original static HTML into a typed, componentized React app.

## About Me
4th-year CSE student at CHRIST University, Bangalore, specializing in AI/ML with an Honours in Cyber Security. Building systems that combine intelligent automation with practical security — from RAG-based chatbots to APK threat detection tools.

## What changed in this conversion
- **HTML → React + TypeScript**: every section (Hero, About, Skills, Projects, GitHub Activity, Blog, Snake game, Contact, Admin) is now a typed component with its own props and state instead of one 1,900-line HTML file with inline `<script>` tags.
- **Scroll animations**: sections now reveal on scroll via an `IntersectionObserver`-backed `useReveal` hook (`src/hooks/useReveal.ts`), staggering children in as they enter the viewport, plus a top scroll-progress bar and a scroll-spy nav that highlights the active section.
- **Beautified**: refined hover states (card elevation, magnetic buttons), a smoother easing curve across transitions, a nav underline animation, and `prefers-reduced-motion` support — while keeping the original terminal/hacker aesthetic (scanlines, grid overlay, glow orb, DM Mono + Syne).
- **Behavior preserved**: the interactive particle-field hero canvas, the fully playable Snake game (arrow keys / WASD), live GitHub stats fetched client-side, the Formspree-backed contact form, and the local (file-protocol-only) admin panel for adding projects/blog posts are all intact, just re-implemented as hooks and components.

## Tech Stack
- React 18 + TypeScript
- Vite
- Google Fonts (DM Mono, Syne)
- Formspree (contact form) + GitHub REST API (activity stats)

## Getting started
```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build
```

Drop your resume at `public/Joyal_Binsu_Resume.pdf` — the "Download Resume" button links to `/Joyal_Binsu_Resume.pdf`.

## Live Site
https://joyalbinsu.netlify.app/
