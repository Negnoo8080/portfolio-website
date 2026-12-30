# Negin Noorinasab · Portfolio

**Live site: [negin-noorinasab.vercel.app](https://negin-noorinasab.vercel.app)**

My personal portfolio: one page that tells the story as you scroll, from my background to my experience, projects and skills.

## What it does

- **Scroll story:** each section has its own pinned scene, drawn live with WebGL2 light fibres that change shape as you scroll.
- **Head turn:** the portrait turns from a three-quarter view to face the visitor. The in-between frames are drawn on a canvas according to the scroll position.
- **Fast and static:** it builds to plain HTML, CSS and JavaScript, with no server, database or tracking.
- **Accessible:** it works with the keyboard and screen readers, respects reduced-motion settings, and still works without WebGL or JavaScript.
- **Easy to edit:** all the text lives in one file, `src/content.ts`.

## Built with

Next.js (App Router, static export) · React · TypeScript · Tailwind CSS · WebGL2 · Vercel

## How it was made: AI-built, human-directed

This site is fully vibe-coded: **Claude Code wrote all of the code.** My part was directing the AI, which is the skill this project shows:

- **Clear briefs:** I described the goal, audience, look and rules up front, using a reference template, a purple and gold theme and strict content rules (no invented facts, no phone number, static and private).
- **Section-by-section direction:** I reviewed every page and steered it through many rounds of feedback, from the scroll scenes to the wording of each section.
- **Content and judgment:** I wrote and approved every word about my experience, chose what to keep private, and decided what got published.
- **AI tools end to end:** Claude Code for the code, testing and deployment, plus AI image tools for my 3D portrait.

The result: from first idea to a live, tested and accessible site in about three days. That kind of speed comes from knowing how to brief, check and guide AI tools well.

## Run it locally

```bash
npm install
npm run dev
```

`npm run build` writes the finished site to `out/`. Each push to `main` deploys to Vercel.

## Project layout

- `src/content.ts`: all the words on the page
- `src/components/`: the sections (Hero, About, Experience, AI & Automation, Projects, Skills, Contact)
- `src/fibres/`: the WebGL fibre engine, shaders and scroll keyframes
- `public/`: résumé, co-op presentation and portrait frames

## Usage

© 2026 Negin Noorinasab. You can read the code and learn from it. The personal content (my name, text, portrait, résumé and presentation) is not licensed for reuse, so please don't copy it to make another site. The Geist fonts are under their own license in `src/fonts/LICENSE.txt`.
