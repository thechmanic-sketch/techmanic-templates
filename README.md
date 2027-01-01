# Techmanic templates

120 website templates of our own (20 industries and school types, 6 styles each), plus a page of about 6,600 designs by others for ideas, in 141 industries.

- **Techmanic templates:** `index.html`
- **Inspiration:** `inspiration.html`

## Make a client's website
1. Copy `clients/example.json` to `clients/their-name.json` and fill it in. `template` is the industry and style, like `beauty-premium`. Write `wa` as numbers only with the country code.
2. Run `node build.mjs clients/their-name.json`
3. Upload everything in `out/their-name/` to their hosting.

You can also set `h1`, `p`, `cta`, `svc`, `why`, `faq`, `rev`, `feat`, `hours`, `areas`, and the colours `m` (main), `a` (accent), `d` (dark), `t` (pale tint). They use the same shape as in `content.mjs`. Set `photos` to a folder with `0.webp` to `7.webp` to use the client's own pictures.

Client sites leave out the example reviews, prices and listings. They appear only when you add real ones. Check the services, questions and promises with the client before it goes live.

Files in `clients/` stay on your PC and are not uploaded to GitHub.

## Show a prospect their own name
Add `?name=Their Business` to any demo link, or type it on the templates page.

## Add more
- **An industry:** add an entry to `content.mjs` and eight photos in `img/<id>/`, then run `node build.mjs`.
- **A style:** add it to `STYLES`, `FONTS` and `LAYOUT` in `build.mjs`, add `assets/<style>.css`, and add one more headline to each `h`.
- **Inspiration:** add a line to `DESIGNS` in `library/inspiration.js` and a picture (560 x 420 webp) in `library/inspiration/`. New industries also go in `GROUPS`.  A price of 0 means free, -1 means it needs a paid plan, `null` means a real website.
- Previews on the templates page are in `library/thumbs/`.

Run `node test.mjs` after any change.

Photos are from Burst by Shopify and are free for commercial use. They may not be sold as photos. Sources: `img/CREDITS.md`.
