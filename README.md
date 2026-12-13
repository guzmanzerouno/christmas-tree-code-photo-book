# Christmas Tree Code Photo Book

A 3D Christmas tree made of letters that writes itself, line of code by line of code — and hangs your photos on it as ornaments drawn with characters.

It is a phone-first web page with no build step and no libraries: open it, add up to three photos, write a message, pick a song and watch the tree program itself. When it is done you can save a one-minute video of your own tree.

**Website:** [christmastreecode.com](https://christmastreecode.com)

<p align="center">
  <img src="docs/demo.gif" alt="The tree building itself, then a photo being printed in letters" width="240">
</p>

![The cover, the tree growing, a photo being printed, a close-up and the finished tree](docs/strip.jpg)

<p align="center">
  <img src="docs/cover.jpg" alt="The cover: three photo slots, the message and the song" width="250">
  <img src="docs/photo-2.jpg" alt="A photo printed in letters inside its gold medallion" width="250">
  <img src="docs/tree.jpg" alt="The finished tree with its gifts and the message" width="250">
</p>

The three pictures in these captures are drawings made with code for the demo.

## What it does

- **The tree builds itself.** Needles, trunk, garland, baubles, 170 lights, gifts and a star appear in order, in 3D, while snow falls and the whole thing keeps spinning.
- **The code is the show.** The panel under the tree scrolls through the real engine file, [`arbolito.js`](arbolito.js), highlighting the function that is drawing what you see.
- **Your photos become ornaments.** Up to three photos hang on the tree as gold-framed medallions. Each one is printed top to bottom in colored letters during its own close-up, one at a time.
- **A message of your own.** One line typed letter by letter, plus an optional second line. Accents and `ñ` are supported.
- **A song.** Four Christmas songs to choose from, played through SoundCloud's official embedded player.
- **A video to keep.** A one-minute MP4 of your tree is rendered in the background on your own device, so the download is ready when you ask for it. It comes in two versions: with the code panel, or the tree alone filling the phone screen.
- **Three languages.** Spanish, English and Portuguese.

## How to use it

1. Tap a photo slot (1, 2, 3) and choose a picture. Drag it to frame it and zoom until the face fills the circle; the preview on the right shows it in letters.
2. Write your message and, if you like, a second line.
3. Pick the song and the language.
4. Tap **light up the tree**.

While it runs: drag to spin the tree, tap to zoom in on the photo facing you, and use the buttons in the top-left corner for music (♪), replay (↻), download video (⤓) and going back to edit (✎).

## Run it locally

You only need Python 3 (or any static file server).

```bash
git clone https://github.com/guzmanzerouno/christmas-tree-code-photo-book.git
cd christmas-tree-code-photo-book
python3 serve.py
```

Then open `http://localhost:8791`. The server also prints an address for a phone on the same Wi-Fi.

Two things to know when testing:

- The three official song uploads are copy-protected (DRM). Browsers only play them on `https` or on `localhost`, so over a plain `http://192.168…` address only the first song plays, and the page says so.
- To publish it, upload the folder to any static host. The `_headers` file sets the security headers on Cloudflare Pages, and `publish.sh` does the upload there, stamping every script with the same version so browsers never mix two releases.

## Technologies

| Area | What is used |
|---|---|
| Language | Plain JavaScript (ES2020), HTML and CSS. No framework, no bundler, no dependencies. |
| Rendering | A custom pipeline: point clouds → rotation and perspective → a z-buffered grid of character cells → a letter per cell. |
| GPU | WebGL 1 with a single fragment shader that looks up each letter in a glyph atlas and adds a soft glow. |
| 2D | Canvas 2D for the glyph atlas, the photo cropper, the letter preview and the video frames. |
| Photos | On-device processing: auto exposure, partial histogram equalization, local contrast, mipmaps, and glyphs chosen by shape. |
| Video | A Web Worker with `OffscreenCanvas`, WebCodecs (H.264) and a small hand-written MP4 writer. `MediaRecorder` is the fallback. |
| Music | SoundCloud Widget API (official embedded player). |
| Type | JetBrains Mono, from Google Fonts. |
| Storage | `localStorage`, only to remember your last message, photos, language and song on your own device. |
| Dev server | A 40-line Python static server (`serve.py`). |

## How it works

| File | Role |
|---|---|
| [`index.html`](index.html) | The page: layout, styles and the security policy. |
| [`arbolito.js`](arbolito.js) | The engine. It builds the point clouds, projects them, fills the letter grid and draws it with WebGL. This is the file shown in the code panel. |
| [`panel.js`](panel.js) | Which line of the engine is "running" at each moment, and the HUD readouts. |
| [`video.js`](video.js) | One video frame, the off-screen render loop and the MP4 writer. |
| [`worker.js`](worker.js) | Runs the engine a second time on its own thread to render the video. |
| [`app.js`](app.js) | The glue: languages, photo cropping, the song, gestures and buttons. |

Each frame, the engine aims the camera, clears the grid and fills it from back to front: the ground, a dark cone so nothing shows through the branches, every point already "born", the snow, the photo medallions, the star and the message. Each cell keeps only its nearest point, then that point is shaded and turned into a letter from its material's own family of characters.

## Privacy and security

- Your photos never leave your device. They are cropped, processed and drawn in the browser; nothing is uploaded.
- There is no backend, and this page sets no cookies.
- The only third-party requests in this code are Google Fonts (the typeface) and SoundCloud (the player).
- On christmastreecode.com, Cloudflare adds its Web Analytics script to count visits. It uses no cookies and does not follow people across sites. The code in this repository does not include it.
- A Content Security Policy limits scripts, frames and connections to those sources.

## Browser support

- Developed and tested on Chrome, at phone sizes.
- The background video needs WebCodecs and WebGL on `OffscreenCanvas` (Chrome, Edge, Android; Safari 17 or later should qualify). Other browsers fall back to recording the page for up to a minute, with pause and stop buttons.
- The exported video is silent: the song plays inside SoundCloud's player, and no audio file is bundled or recorded.

## Credits

Created by **Carlos Guzman** — [envynet.com](https://envynet.com) — [@guzmanzerouno](https://github.com/guzmanzerouno) on GitHub and [Instagram](https://www.instagram.com/guzmanzerouno/).

## License

Free to use, copy, modify and share under the [MIT License](LICENSE), with one added condition: **the author credit `@guzmanzerouno` must not be removed**. It has to stay in the source files and in the signature the app shows on screen and in its videos. You are welcome to add your own name next to it.

## En español

Un árbol de Navidad en 3D hecho de letras que se programa solo y cuelga tus fotos como adornos dibujados con caracteres.

1. Toca un espacio de foto (1, 2, 3), elige una imagen, arrástrala para encuadrarla y acércala hasta que la cara llene el círculo.
2. Escribe tu mensaje y, si quieres, una segunda línea.
3. Elige la canción y el idioma.
4. Toca **encender el arbolito**.

Tus fotos nunca salen de tu teléfono. El video de un minuto se prepara solo, en segundo plano, y se guarda sin sonido.

Para probarlo en tu computadora: `python3 serve.py` y abre `http://localhost:8791`.

Uso libre bajo licencia MIT, con una condición: no quitar el crédito al autor, `@guzmanzerouno`.
