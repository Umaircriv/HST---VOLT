# VOLT landing page with a 3D showroom

A static landing page for VOLT electric bikes. It includes a walk-through 3D showroom, the model range, a variant comparison table, a running-cost calculator, a dealer finder and a test-ride form.

## Run it locally

The 3D showroom needs to be served over http, so it won't load if you open the file directly. Use either of these:

- On Windows, double-click `preview.cmd`.
- Or run `python -m http.server 8080` in this folder, then open http://localhost:8080.

## Files

- `index.html`: the page
- `css/styles.css`: all styles
- `js/data.js`: models, variants, prices, dealers and contact details (edit them here)
- `js/main.js`: the range cards, comparison table, cost calculator, dealer finder and test-ride form
- `js/showroom.js`: the 3D showroom, built with three.js r149 loaded from a CDN
- `assets/img/`: banners, card images, 360° frames and showroom sprites
