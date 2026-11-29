# Retroverse — the old-web edition

A hand-coded, late-90s-style homepage for [Retroverse](https://theabdullahsaleem.github.io/Retroverse/), a free Hack Club YSWS for ages 13–18. Build something that feels like another decade, ship it, and trade your hours for real retro gear.

The original site is clean and modern. This version is a love letter to Geocities, personal homepages, tiled starfields, guestbooks, webrings and 88×31 buttons. It is still the same program.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 4173
```

Then visit <http://127.0.0.1:4173>.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home: hero, news, how it works, ideas, shop preview, questions, RSVP |
| `ideas.html` | All eight project ideas, retro rules, and a "pick one for me" button |
| `shop.html` | The shop, the tape economy, and the wishlist |
| `faq.html` | All nine questions, answered |
| `guestbook.html` | A working browser-local guestbook |
| `links.html` | Sites we like, a button to steal, and full credits |

## The interactive bits

- **Chiptune player** — an original four-bar loop generated with the Web Audio API. Square lead, triangle bass, noise hats. Click `▶ PLAY`; no autoplay.
- **Hit counter** — stored in `localStorage`, incremented once per browser session. It starts at 1337.
- **Guestbook** — entries are saved in `localStorage` and rendered safely with `textContent`. No server, no tracking. Seeded entries are in the HTML.
- **Pick one for me** — picks a random idea and highlights it.
- **Sparkle cursor trail** — on by default for mouse users; there is a toggle in the sidebar. Disabled for touch and reduced-motion users.
- **Old web tour** — the random button on the links page opens one of the listed sites.

## Structure

```
index.html, ideas.html, shop.html, faq.html, guestbook.html, links.html
css/style.css        all styling, no framework
js/site.js           all behaviour, no dependencies
img/                 photos + Hack Club flag + 88×31 button
favicon.svg          pixel floppy disk
```

## Credits

Photos: computer by dullhunk (public domain); handheld and instant camera from rawpixel (CC0); Walkman by Norisa1, film camera by CapCase, floppy disk by 30pincom (CC BY 2.0). Product names belong to their owners, who are not involved with this program.

Design ancestors: Geocities, [Fluffy's World](http://www.fluffy.com/fluffy/Fluffyhome.html), [fairygore](https://fairygore.neocities.org/), and [Cyber Beach](http://cyber-beach.com/). Thank you for leaving the lights on.

The program itself: [Retroverse](https://theabdullahsaleem.github.io/Retroverse/) by Hack Club. Source for this rewrite lives alongside this README.
