# Wanderlust on the Road

Zsolt Stenger’s photography portfolio, built with Vue 3, TypeScript, Onyx and Vite.

From this directory, run `npm ci` followed by `npm run dev`. Use Node.js 22.12 or later. The first run generates responsive WebP files from the photographs in `src/assets`. Subsequent runs reuse the generated files.

Edit captions, categories (source directory or category override) and gallery order in `scripts/catalog.json`. Photos in the `me` directory are reserved for the homepage introduction. Each photo has variants up to 2560 pixels wide, limited by the source resolution.

`npm run build` type-checks the app and creates the production site in `dist`. Preview it with `npm run preview`. The default base path is `/wanderlustontheroad/`, matching the existing GitHub Pages project. The build includes direct entry points for `gallery/` and the former `aboutme/` URL. To publish to the configured Git remote, run `npm run deploy`.
