# Joyal Binsu — Portfolio (React + TypeScript)

A single-page personal portfolio showcasing work in AI/ML, full-stack development, and cybersecurity, designed like the cover and pages of a print magazine.

## About Me
4th-year CSE student at CHRIST University, Bangalore, specializing in AI/ML with an Honours in Cyber Security. Building systems that combine intelligent automation with practical security — from RAG-based chatbots to APK threat detection tools.

## Design: "The Portfolio Issue"
A paper-and-ink editorial theme: warm paper with a subtle grain, near-black ink, one vermilion accent, Instrument Serif headlines and DM Mono labels.

- **Landing intro** (`Intro.tsx`): on a blank page, "Joyal" and *Binsu* rise out of the page one line at a time (mask rise), then glide into place on the cover. Click or press Esc to skip; skipped for reduced-motion users and deep links.
- **Magazine-cover hero** (`Hero.tsx`): masthead nav, two-column bio with a drop cap, and a silhouette of Joyal (traced from a side-profile photo, drawn as a single vector path in `Silhouette.tsx`) against a red disc. On scroll, every layer moves at its own speed — the name halves slide apart, the disc and a giant outlined "No. 04" lag behind, the text lifts away.
- **Sideways About** (`About.tsx`): the section pins and scrolling moves a strip of panels sideways, pausing on each one. The intro line reads in word by word first. Outlined words, code symbols and skill tags drift at different depths around the panels.
- **Parallax Projects** (`Projects.tsx`): each project row has a huge outlined number and short name behind the card and an accent ring in front, all moving at different speeds.
- **Scroll ornaments** (`ScrollDecor.tsx`): ink rings, red dots, registration marks, asterisks, wave squiggles, halftone patches and small italic words scattered down the page, each drifting and turning at its own pace.
- Everything respects `prefers-reduced-motion`.

The previous dark "terminal" design is kept on the `old-design` branch.

## Also included
The fully playable Snake game (arrow keys / WASD), live GitHub stats fetched client-side, the Formspree-backed contact form, and the local (file-protocol-only) admin panel for adding projects and blog posts.

## Tech Stack
- React 18 + TypeScript
- Vite
- Google Fonts (Instrument Serif, DM Mono)
- Formspree (contact form) + GitHub REST API (activity stats)

## Getting started
```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build
```

Drop your resume at `public/Joyal_Binsu_Resume.pdf` — the "Resume" button links to `/Joyal_Binsu_Resume.pdf`.

## Live Site
https://joyalbinsu.netlify.app/
