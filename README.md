# Minesweeper

Left click opens a cell, right click places a flag. Open every safe cell to win.

```
npm ci
npm run dev
npm run build && npm run preview
npm run lint
npm run format
npm test
```

Pages: `/` game, `/skins?category=space` filtered skins, `/skins/rocket` one skin.

`react-router` handles routing: `BrowserRouter`, real links and search parameters with little code.

`zod` validates the save data in `localStorage`.
