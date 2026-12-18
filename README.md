# Shelfmark

Dark, touch-friendly tracker for books, movies and TV shows. Live at https://bailey99.github.io/shelfmark/

## Install on iPad / iPhone
Open the link above in Safari once while online, then Share → Add to Home Screen. The app opens full screen and loads fast. Your saved library works offline; search and covers need internet.

The home-screen app keeps its own storage, separate from Safari. Move a library across with Export / Import (the backup includes your TMDB key, so keep the file private).

## Develop
Edit `src/shelfmark-source.html`, then:

    npm install
    npm run build

This writes the self-contained `index.html` (React and Tailwind bundled, no CDN scripts). `sw.js` and `manifest.webmanifest` make it installable and available offline. Bump the cache names in `sw.js` only if you change its file list.
