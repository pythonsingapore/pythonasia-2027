# Python Asia 2027

The Python Asia 2027 website for Singapore. The complete static site lives in `site/`. It uses HTML, CSS, JavaScript, SVG and local fonts.

## Local development

Use Node.js 20 or newer, npm and Python 3. There are no npm dependencies.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173/ and refresh after edits. Run `npm test` to check JavaScript syntax and local links. Run `npm run build:pages` and `npm run preview` to inspect the Pages build on port 4173. The existing Pages workflow publishes `dist/` from main.

## Editing

- Edit the conference text, organiser links and sponsorship details in `site/index.html`. Keep tier labels, prices and benefits consistent with `site/sponsors.js` and `site/prospectus/index.html`.
- Edit Behind the Design in `site/design/` and the Code of Conduct in `site/conduct/`.
- Use relative links for GitHub Pages. The former /coc URL redirects to /conduct/. The old Speakers and Schedule URLs now point to #speakers and #schedule on the home page.
- Edit the regional pages in site/{about,community,venue}/index.html. Run `python3 art/scenes.py` to regenerate their SVG illustrations.
- The preview in `site/programme.js` uses six fictional talks in two groups of three. Each entry supplies a cinema card, speaker list entry and programme row. Replace the mock content and sample labels when confirmed.
- The walkers share a gait and palette in `site/community.js`. Chinatown and the shrine use the main canvas. In Hong Kong and Java, only the pedestrian strips animate on separate canvases. Edit the village path in `javaPath` to move the terrace and its walkers together.
- Edit the Portland Street scene in `art/scenes.py`, the moving taxi in `site/index.html` and `site/programme.css`, and the opt-in Web Audio effects in `site/street.js`.
- Check that each orchid petal opens its own destination and that the section marker follows the current view. On a phone, scroll down from Sponsorship and back to check the title fade. The prospectus is available from the menu and below the tier benefits.
- Flip a speaker card and follow “View talk” to the expanded session. Check that the speaker link takes you back to the matching card. On phones, Speakers and Schedule follow normal document scrolling.
- Test keyboard navigation, narrow screens and the pause button. Pausing switches to normal document flow. The site respects reduced motion.
- Illustration and lettering generators live in `art/`. Generated assets are checked in so ordinary site changes need no asset build.
## Visual references

- Singapore: [NParks’ national flower record](https://www.nparks.gov.sg/florafaunaweb/flora/2/5/2539), *Papilionanthe* (Vanda) Miss Joaquim.
- Japan: [JNTO’s Heian-jingu shrine guide](https://www.japan.travel/en/spot/1195/) for the distinct threshold and roof silhouettes. The illustration is an original composite, not a reconstruction of a named shrine.
- Taiwan: [Taiwan Forestry and Nature Conservation Agency’s Alishan guide](https://www.forest.gov.tw/EN/0000184) for the forest railway and cypress landscape. The illustration is not a railway route map.

## Editing Chinatown

The opening artwork is procedural SVG. Edit the temple, shophouses, lanterns and road in `site/chinatown-worker.js` and run `node art/chinatown.mjs` from the project root. Commit the generated `site/chinatown.svg` as well. This uses only Node's built-in modules. The moving bus and street lighting live in `site/estate.js`. Preview with `python3 -m http.server 8000 --directory site`.

The [PyCon SG 2026 prospectus](https://pycon.sg/assets/sponsorship-prospectus.pdf) inspired the layout but reports 2025 figures. For the 2026 recap use the [published programme](https://github.com/pythonsingapore/pyconsg-2026/blob/5b0673d1a7160edac2a4ad9c3420e66a08221d84/schedule.html) and [sponsor and partner listings](https://github.com/pythonsingapore/pyconsg-2026/blob/5b0673d1a7160edac2a4ad9c3420e66a08221d84/index.html#L1242-L1362). The artwork in site/prospectus/2026 comes from that revision’s assets directory. PNGs are scaled proportionally. Apify appears in both sponsor groups. The organiser estimated about 350 attendees in 2026. The 2027 forecast is separate. [SUTD’s contact page](https://www.sutd.edu.sg/contact-us/contact-sutd/) verifies the campus address only. Dates and venue are provisional.
