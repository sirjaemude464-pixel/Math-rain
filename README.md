# Minesweeper

[![CI/CD](https://github.com/sirjaemude464-pixel/Math-rain/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sirjaemude464-pixel/Math-rain/actions/workflows/ci.yml)

App: https://sirjaemude464-pixel.github.io/Math-rain/

Left click opens a cell, right click places a flag. Open every safe cell to win.

```
npm ci
npm run dev
npm run build && npm run preview
npm run lint
npm run format
npm test
npm run typecheck
npm run test:e2e
```

Pages: `/` game, `/skins?category=space` filtered skins, `/skins/rocket` one skin.

`react-router` handles routing: `BrowserRouter`, real links and search parameters with little code.

`zod` validates the save data in `localStorage`.
