# TDRA Touchscreen Interface

Static HTML/CSS/JS kiosk interface matching the supplied TDRA reference composition.

The launcher is [index.html](./index.html). It links to the exhibition interface in [big-screen.html](./big-screen.html) and the phone interface in [phone.html](./phone.html).

## Run locally

Serve this folder with any static server, then open `index.html` in a browser. Project videos are optional: place final media in `videos/` using the filenames referenced in `index.html` (`10giga.mp4`, `fed-ai.mp4`, `dispute.mp4`, `uae.mp4`, `uae-pass.mp4`, `accessibility.mp4`, and `uaepay.mp4`). Without a video file, the full-screen project view shows a polished media-ready fallback state.

## Editable layers

- `styles.css`: atmosphere, ceiling/floor grid, cyan beam, card glass treatment, animation and responsive layout.
- `index.html`: TDRA brand lockup, seven project CTA cards, image layers and full-screen video view.
- `assets/`: supplied project logo artwork, one file per card.
- `app.js`: card selection, full-screen playback, fallback behavior and HOME/ESC navigation.
- `phone.html`, `phone.css`, `phone.js`: mobile-oriented UAE PASS and UAEPay experience based on the supplied phone reference.
