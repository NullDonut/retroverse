# Retroverse: the cassette-label edition

A hand-coded personal homepage for [Retroverse](https://theabdullahsaleem.github.io/Retroverse/), a free Hack Club YSWS for ages 13–18. Build something that feels like another decade, ship it, and trade your hours for real retro gear.

The design comes from a cassette tape: a charcoal shell, a cream label, and one set of four stripes. The body is a system serif, small labels use a system mono, and the page is plain HTML and CSS with a little JavaScript. It is still the same program.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 4173
```

Then visit <http://127.0.0.1:4173>.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home: intro, news, how it works, six ideas, shop preview, questions, RSVP |
| `ideas.html` | Eight project ideas, what counts as retro, and a start-here note |
| `shop.html` | Four planned items, how tapes work, and the wishlist |
| `faq.html` | All nine questions, answered with different amounts of detail |
| `guestbook.html` | A browser-local guestbook with an empty state |
| `links.html` | Sites we like, an 88×31 button, and full credits |

## The interactive bits

- **Chiptune player**: an original four-bar loop generated with the Web Audio API. Square lead, triangle bass, noise hats. Click Play; there is no autoplay and no visualizer.
- **Hit counter**: stored in `localStorage`, incremented once per browser session. It starts at 1337.
- **Guestbook**: entries are saved in `localStorage` and rendered safely with `textContent`. No server, no tracking, no sample entries.
- **Pick one for me**: picks a random idea and underlines it.
- **Old web tour**: the random button on the links page opens one of the listed sites.

## Structure

```
index.html, ideas.html, shop.html, faq.html, guestbook.html, links.html
css/style.css        all styling, no framework
js/site.js           all behaviour, no dependencies
img/                 photos, Hack Club flag, 88×31 button
favicon.svg          cassette-label icon
```

## Personalize it

The site is set up so the owner can make it theirs without touching the layout:

- Replace the Commodore 64 photo on the homepage with a photo of your own gear, and write a real caption. There is a TODO comment beside it.
- Replace the floppy photo on the ideas page with a photo of your own desk or project.
- Add real news updates under the launch date.
- Add real guestbook entries if you have them. The page currently starts empty.
- Add your name or a personal note in the footer. There is a TODO comment for it.
- Replace the 88×31 button with your own. The current one is a placeholder in the site palette.
- Replace the stock shop photos with photos of the actual gear once the shop is stocked.

## Credits

Photos: computer by dullhunk (public domain); handheld and instant camera from rawpixel (CC0); Walkman by Norisa1, film camera by CapCase, floppy disk by 30pincom (CC BY 2.0). Product names belong to their owners, who are not involved with this program.

Design ancestors: Geocities, [Fluffy's World](http://www.fluffy.com/fluffy/Fluffyhome.html), [fairygore](https://fairygore.neocities.org/), and [Cyber Beach](http://cyber-beach.com/).

The program itself: [Retroverse](https://theabdullahsaleem.github.io/Retroverse/) by Hack Club. Source for this rewrite lives alongside this README.
