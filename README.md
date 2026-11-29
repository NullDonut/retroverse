# Retroverse: the cassette-label edition

A hand-coded personal homepage for [Retroverse](https://theabdullahsaleem.github.io/Retroverse/), a free Hack Club YSWS for ages 13–18. Build something that feels like another decade, ship it, and trade your hours for real retro gear.

The design comes from a cassette tape: a charcoal shell, a cream label, and one set of four stripes. Zilla Slab is loaded for display, Georgia is the body, and system mono is used only for small labels and dates. The page is plain HTML and CSS with a little JavaScript. It is still the same program.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 4173
```

Then visit <http://127.0.0.1:4173>.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home: intro, how it works, five ideas, shop preview, four questions, RSVP |
| `ideas.html` | Eight project ideas, what counts as retro, and a start-here note |
| `shop.html` | Four planned items, how tapes work, and the wishlist |
| `faq.html` | All nine questions, answered with different amounts of detail |
| `guestbook.html` | A browser-local guestbook with an empty state |
| `links.html` | Sites we like and full credits |

## The interactive bits

- **Chiptune player**: an original four-bar loop generated with the Web Audio API. Square lead, triangle bass, noise hats. Click Play; there is no autoplay and no visualiser.
- **Guestbook**: entries are saved in `localStorage` and rendered safely with `textContent`. No server, no tracking, no sample entries.

Everything else is static. The pages read without JavaScript; the guestbook form and the player need it.

## Structure

```
index.html, ideas.html, shop.html, faq.html, guestbook.html, links.html
css/style.css        all styling, no framework
js/site.js           player and guestbook, no dependencies
fonts/               Zilla Slab 600 and 700, plus the OFL licence
img/                 four treated product photos (WebP) and og.jpg
favicon.svg          cassette-label icon
```

## Design notes

**Palette.** Seven colours, no others:

| Token | Hex | Role |
| --- | --- | --- |
| `--shell` | `#2B2B2E` | Page ground and cassette shell |
| `--label` | `#F5E9DA` | Cream column, labels, buttons |
| `--ink` | `#1F1F21` | Text, rules, cassette window |
| `--red` | `#D9453B` | Stripe, hover underline |
| `--orange` | `#EE8A2B` | Stripe |
| `--green` | `#A8BF48` | Stripe |
| `--teal` | `#2BA6A2` | Stripe, focus ring, selection |

**Type.** Zilla Slab 600/700 for display; Georgia for body; system mono for small labels, dates, and the step numbers. No third loaded family.

**Photos.** Each product photo is cut out, cropped to 4:3, converted to grayscale, given a little contrast and a subtle 4×4 ordered dither, then saved as WebP on white. `mix-blend-mode: multiply` drops the white into the cream page. The four files are 11–37 KB.

**Layout.** One 40rem cream column on charcoal, 1px ink rules, 0–2px radii, no shadows, no gradients, no tilt. The cassette is the only illustration. The four stripes appear once in the header and once above the footer.

**Accessibility.** Skip link, visible focus rings (ink on cream, teal on charcoal), 44px minimum targets, labelled form fields, `aria-current` on the active nav item, `aria-pressed` on the player, `prefers-reduced-motion` support, and text contrast of at least 4.5:1 for body copy.

## Personalize it

The site is set up so the owner can make it theirs without touching the layout:

- Replace the four stock shop photos with photos of the actual gear. Keep 4:3, 800×600, a white background, and the same grayscale/dither treatment so `multiply` keeps working.
- Set the real shop items and the tape exchange rate. The current copy says they are not set.
- Add real news or updates if you want them. The home page currently has no news section.
- Add real guestbook entries if you have them. The page starts empty.
- Add your name or a personal note in the footer if you want one.
- Replace the RSVP URL if it changes.
- Add more links to `links.html` if you like. The current list is deliberately short and reachable.

## Credits

Photos: handheld and instant camera from [rawpixel](https://www.rawpixel.com/), CC0; Walkman by [Norisa1](https://www.flickr.com/photos/40781985@N08/53387861781) and film camera by [CapCase](https://www.flickr.com/photos/7467877@N07/13625372544), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Product names belong to their owners, who are not involved with this program.

Design ancestors: Geocities and [Fluffy's World](http://www.fluffy.com/fluffy/Fluffyhome.html).

The program itself: [Retroverse](https://theabdullahsaleem.github.io/Retroverse/) by Hack Club. Source for this rewrite lives alongside this README.

