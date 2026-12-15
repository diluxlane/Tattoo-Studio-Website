# Tattoo Studio — Website

A dark, editorial concept site for a French tattoo studio in Nancy: full-bleed hero slider, staggered gallery, FAQ accordion and a booking form, built as a static site with GSAP and Lenis.

**Live:** pending — this site deploys to `tattoo-studio-website-zyberlane` on Vercel. This line will carry the URL as soon as it answers.

![Desktop hero](screenshots/desktop-hero.png)

![Desktop artists](screenshots/desktop-artists.png)

![Mobile hero](screenshots/mobile-hero.png)

## About the build

- Static HTML, CSS and vanilla JS. GSAP + ScrollTrigger for the reveals and parallax, Lenis for smooth scrolling, both vendored locally.
- Playfair Display (roman and italic) and Jost self-hosted as woff2. No webfont CDN.
- All photography is served as WebP at two widths with `srcset`; the map is a locally stitched dark raster.
- Scroll reveals start mid-screen; the whole page resolves instantly under `prefers-reduced-motion`.
- Front end only: the booking form validates in the browser and sends nothing. No backend, no analytics.

## Notes

- Concept project. Tattoo Studio is a demonstration of design and motion by Zyberlane, not a real studio. There are no real contact details anywhere on the site: the phone, email and address controls are dead links that open the concept-project card, and no social profile is linked.
- Photography: Pexels, used under the Pexels licence. Map: © Esri, HERE, Garmin, © OpenStreetMap contributors.
- Design adapted by Zyberlane from an unsigned design reference.
- Presented by Zyberlane — https://zyberlane.com
