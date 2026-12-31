# Portfolio 4.0

Gokulakannan A's portfolio: a slowly turning night sky where each project is a constellation.
Tap one and its stars fly together into that project's pixel picture (clinic, rupee coin,
eye-drop bottle, chat bubble, browser) while the details open beside it, or as a sheet on phones.

- `src/app/content.ts` holds all the wording and where each constellation sits on the map.
- `src/app/constellations.ts` holds the star shapes (points and the lines between them).
- `src/app/pixel-art.ts` holds the pictures, drawn as rows of letters (one letter = one pixel).
- `src/app/sky.ts` draws the sky and moves the stars (plain canvas, browser only).
- A link like `#project-kanakx` opens that project. Esc or the ✕ closes it.
- People who ask for less motion get the pictures without movement.

```bash
npm start            # dev server
npx ng build         # production build in dist/portfolio/browser
npm run deploy       # publish to GitHub Pages under /portfolio-4.0/
```

Live at https://kannan-dev-01.github.io/portfolio-4.0/
