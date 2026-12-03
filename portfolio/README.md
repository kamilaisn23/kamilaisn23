# Portfolio development

The GitHub profile stays in `README.md`; the interactive site lives in `portfolio/`.

Run `npm ci`, then `npm run dev` for a local preview. Run `npm run build` to generate the static `docs/` output. The generated directory is ignored; GitHub Actions builds and publishes it to GitHub Pages after portfolio source changes are pushed to `main`.

GitHub Pages must be enabled with **GitHub Actions** as its source in the repository's Settings → Pages. The expected project URL is https://kamilaisn23.github.io/kamilaisn23/ . A custom domain or Pages setting can change that URL.

The contribution-garden workflow and its original profile assets remain in place. The site's calendar is a snapshot from the last portfolio build, with a link to GitHub's live contributions. Run the portfolio workflow manually to refresh the website snapshot.

The badge is an original Three.js implementation with a pink frame featuring the owner's GitHub profile photo, a draggable card, and a spring return. The visual reference is [fattahmaulana/3D_CARD](https://github.com/fattahmaulana/3D_CARD). No source code, model, photograph, or texture from that reference repository is distributed here.

FluxLines is adapted from [React Bits](https://reactbits.dev/backgrounds/flux-lines); its source notice and MIT + Commons Clause license are retained in `portfolio/flux.js` and `assets/flux-lines.LICENSE.txt`. The font is Inter, licensed under the SIL Open Font License; see `assets/portfolio-inter.LICENSE.txt`.

GSAP ScrollTrigger handles heading entrances, Motion handles card entrance/hover/press feedback, Lenis smooths desktop scroll, and the small local Magnet implementation caps movement at 8px. The animated elements support reduced motion and the page's pause control. Content and links remain usable without WebGL.
