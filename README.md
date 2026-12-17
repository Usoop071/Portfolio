# Usoop — Developer Journey Portfolio

A Blocksort-inspired personal portfolio for **Utsab Shah (Usoop)**. One continuous GSAP/ScrollTrigger
SVG vine runs down the centre of the page, sprouting branches that grab the real content containers
and sprout leaves as you scroll — from the hero to the contact endcap.

**Live site:** [utsabshah.com.np](https://utsabshah.com.np/) — hosted with GitHub Pages from the
`docs/` folder on `main` (repo: [Usoop071/Portfolio](https://github.com/Usoop071/Portfolio)).

Built with **React 18 + Vite 6 + GSAP 3 + Framer Motion 11** and plain CSS. Fonts are self-hosted
(Bricolage Grotesque, Space Mono, JetBrains Mono). The palette uses the original cream / ink /
yellow / blue / green / coral system.

## Run locally

```bash
npm install
npm run dev                      # http://localhost:5173
npm run build                    # production bundle in dist/
npm run preview                  # preview the production build
npm run refresh:contributions    # refresh the real GitHub activity snapshot
npm run build:pages              # rebuild the production site into docs/ for GitHub Pages
```

## Where things live

| Path | What it controls |
| --- | --- |
| `src/data/site.js` | **Single source of truth** for links, assets, and all section copy |
| `src/data/contributions.json` | Dated snapshot of `@Usoop071`'s public GitHub contributions |
| `src/sections/` | The seven chapters: Hero, Linux, Web, Blocksort, Home Server, Interests, Contact |
| `src/components/JourneyThread.jsx` | Central SVG vine, branch grabs, leaves, checkpoints, ScrollTrigger scrub |
| `src/components/GitHubContributions.jsx` | Static contributions heatmap + stats rendered from the snapshot |
| `src/components/Navbar.jsx` | Sticky nav, mobile menu, scroll progress, active chapter |
| `src/styles/global.css` | Design tokens, layout, all chapter styles, vine + contributions styles |
| `src/styles/animations.css` | Keyframes and reduced-motion overrides |
| `scripts/refresh-contributions.mjs` | Fetches the public GitHub contributions calendar and rewrites the JSON snapshot |
| `src/assets/images/` | Real screenshots and portrait |
| `src/assets/fonts/` | Self-hosted `.woff2` fonts |

## The central vine

- The trunk stays on the middle axis of the page (a simplified spine in the left gutter on small
  screens) and waves gently from the hero start checkpoint to the contact endcap.
- Any element with `data-vine-grab="..."` gets a curved branch that reaches out and latches onto its
  nearest edge, plus a small animated grab marker and leaves. Add that attribute to new containers
  and the vine will pick them up automatically.
- Live DOM boxes (text lines, images, panels) are used to build an occlusion mask, so the vine slips
  behind copy and cards instead of painting over them. Checkpoints are snapped to free stretches of
  the spine, and their labels pick whichever side has clear space.
- A scrubbed timeline draws the trunk, branches and leaves in order; a lead marker follows the
  drawing tip, accent dashes flow while crossing yellow/blue chapters, and checkpoints/grab markers
  activate as the line reaches them.

## Directional scroll reveals

Generic reveals live in `src/App.jsx`:

- `data-reveal="up" | "left" | "right"` slides an element in from that direction.
- `data-reveal-group="alternate"` (or `left` / `right` / `up`) staggers children of a grid/row.
- `data-reveal-delay` and `data-reveal-distance` are optional tweaks.
- Inline transforms are cleared when a reveal completes so hover lifts stay reliable.

## Adding the LinkedIn link

No LinkedIn URL was supplied, so nothing was invented. Open `src/data/site.js` and set:

```js
linkedin: 'https://www.linkedin.com/in/your-profile/',
```

The "link pending" placeholders in the Hero and Contact cards will become real links automatically.

## Adding real home-server captures

The Home Server chapter intentionally shows clearly labelled **screenshot placeholders** rather than
fake terminal captures. To replace them:

1. Drop the real images into `src/assets/images/`, for example:
   - `server-hardware.jpg` (photo of the GMKtec mini PC)
   - `server-terminal.png` (SSH session)
   - `server-cockpit.png` (Cockpit dashboard)
   - `server-filebrowser.png` (File Browser UI)
2. Import them at the top of `src/data/site.js` and wire them into `assets.server` and
   `serverCaptures`:

```js
import serverHardware from '../assets/images/server-hardware.jpg';
import serverTerminal from '../assets/images/server-terminal.png';
import serverCockpit from '../assets/images/server-cockpit.png';
import serverFileBrowser from '../assets/images/server-filebrowser.png';

export const assets = {
  // ...
  server: {
    hardware: serverHardware,
    terminal: serverTerminal,
    cockpit: serverCockpit,
    fileBrowser: serverFileBrowser,
  },
};
```

3. Set each capture's `src` in `serverCaptures` (e.g. `src: serverTerminal`). `CaptureSlot` will then
   render the framed, animated image instead of the placeholder.

## GitHub contributions snapshot

The heatmap in the Web chapter reads `src/data/contributions.json`, a real snapshot fetched from the
public endpoint `https://github-contributions-api.jogruber.de/v4/Usoop071?y=last`. The panel shows
the snapshot date, total contributions, active days, longest streak, busiest day and the full
53-week calendar. Nothing is generated client-side from invented data.

Run `npm run refresh:contributions` whenever you want to update the snapshot. The script validates
the response shape, normalises levels (0–4) and updates the snapshot date.

## Notes

- All external links are verified (GitHub, Blocksort live/repo, earlier portfolios, email).
- The Blocksort chapter has a yellow background, so the vine accent flips to blue while crossing it
  and its active checkpoints switch to blue too.
- `prefers-reduced-motion` is respected throughout: reveals, ticker, stamp, ping, leaf sway and dash
  flow are disabled and the vine renders fully drawn with all checkpoints and leaves visible.
- Mobile/tablet use a simplified single vine line in the left gutter with the same branch grabs.
