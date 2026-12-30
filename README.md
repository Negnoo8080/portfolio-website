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

**How it was made:** this site is fully vibe-coded: Claude Code wrote all of the code. I led the project: I chose the design and the scroll story, wrote and approved all the content, gave feedback on each version and decided what was published. I share it as an example of directing an AI coding agent to a finished, live product.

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
