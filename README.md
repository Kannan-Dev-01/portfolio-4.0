# Portfolio 4.0

Gokulakannan A's portfolio: a dark, starry one-page site where square particles gather into a
small pixel picture for each section and each project (laptop, clinic, rupee coin, eye-drop
bottle, chat bubble, browser, briefcase, light bulb, envelope).

- `src/app/content.ts` holds all the wording.
- `src/app/pixel-art.ts` holds the pictures, drawn as rows of letters (one letter = one pixel).
- `src/app/particle-field.ts` draws the stars and moves the particles (plain canvas, browser only).
- People who ask for less motion get the pictures without movement.

```bash
npm start            # dev server
npx ng build         # production build in dist/portfolio/browser
```

Not published yet. `npm run deploy` pushes to GitHub Pages under /portfolio-4.0/ once a
Kannan-Dev-01/portfolio-4.0 repo exists.
