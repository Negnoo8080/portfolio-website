# Portfolio

Next.js, TypeScript and Tailwind CSS. It builds to plain static files.

- **Change the words:** edit `src/content.ts`
- **Change the résumé:** replace `public/Negin_Noorinasab_Resume.pdf`
- **Change the portrait:** replace the pictures in `public/portrait/` (the head turns from `first` through `01` to `22` and ends on `last`)
- **Hide the co-op presentation:** set `presentation` to `null` in `src/content.ts`
- **Change the scroll animation:** edit the keyframes in `src/fibres/story.ts`

```bash
npm install
npm run dev
```

`npm run build` writes the finished site to `out/`.
