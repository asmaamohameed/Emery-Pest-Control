# Emery Pest Control: one-page website

This is a static one-page site for **Emery Pest Control**, 26424 Orange Ave, Loma Linda, CA 92354, (909) 380-2414.
It is plain HTML, CSS and JavaScript with no build step. It's made to be pushed to GitHub and deployed on Vercel.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 5176
```

Then visit http://localhost:5176.

## Deploy (GitHub → Vercel)

1. Push this folder to a new GitHub repository. `images/raw/` (the original photos and hero video) is left out by `.gitignore`.
2. In Vercel, choose **Add New → Project**, import the repository and keep the defaults: Framework "Other", no build command, output directory = root.
3. Vercel serves `404.html` for unknown addresses automatically.

## Before launch

- [ ] **Domain.** Replace `emery-pest-control.vercel.app` with the real address in `index.html` (12 places: canonical, Open Graph, JSON-LD), `robots.txt` and `sitemap.xml`.
- [ ] **Activate the form.** Submit one test request from the live site. FormSubmit then emails **emerypestcontrol@gmail.com** an "Activate Form" link, which the owner clicks once. Requests are only delivered after that. They don't need an account or a sign-up.
- [ ] **License number.** Ask John for the Structural Pest Control Board (SPCB) company license number and add it to the footer (`.footer-bottom`) and the JSON-LD. California doesn't require it in ads, but customers look for it.
- [ ] **Confirm with the owner:**
  - Mosquito and bird control. Birds are on the flyer; mosquitoes are not.
  - Bed bug fumigation (from an Instagram reel).
  - The "Licensed & insured" line (from the flyer).
- [ ] **Reviews.** The five reviews are copied word for word from Google Maps. The "Happy Camper" review is shortened with "…": one sentence about products being "human-safe, pet-safe" was left out, because California rules (16 CCR §1999.5) don't allow safety claims in pest control ads. Keep it that way.

## Structure

```
index.html            the page (all sections, inline SVG icons and pest sketches, JSON-LD)
404.html              not-found page
css/
  base.css            colors, fonts, reset, buttons, torn-paper edges, tape, reveal
  layout.css          header, mobile menu, footer, phone action bar
  components.css      chips, quote form, stamp, marquee, photo viewer
  sections.css        hero, about, services, pest library, jobs, reviews, contact, final CTA
  responsive.css      breakpoints (1180 / 1024 / 820 / 720 / 380) and reduced motion
  motion.css          all animations: hero entrance, scroll reveals, sketch drawing, ant trail, hovers
js/
  main.js             starts every module (one failure can't break the rest)
  modules/
    header.js         header on scroll, active nav link, phone action bar, footer year
    menu.js           mobile menu
    hours.js          "Open now" status in Loma Linda time + today's row in the hours table
    forms.js          free inspection form → FormSubmit → owner's Gmail
    spotlight.js      "Get a free inspection" links: pick the pest, highlight the form
    pests.js          pest library tabs
    jobs.js           recent jobs photo strip + full-screen viewer
    reviews.js        reviews loop
    reveal.js         scroll reveals (.is-in / .is-revealed) + a catch-up for fast scrolling
    motion.js         pauses looping animations while they are off screen
images/
  logo.png/.webp      the 150px logo with the white background removed
  hero-video.mp4      hero background video (loads after the page; pauses off screen)
  hero-poster.webp    first frame of that video, shown until it plays
  about-*.webp        the two taped photos in "About"
  jobs/               job photos (600×800) and jobs/full (1200×1600) for the viewer
  raw/                original photos and hero video (not deployed)
```

## Common edits

| What | Where |
|---|---|
| Phone number | Search `909` / `+19093802414` in `index.html` and `404.html` |
| Hours | `HOURS` in `js/modules/hours.js`, the hours table and footer in `index.html`, `openingHoursSpecification` in the JSON-LD |
| Form email | `FORM_ENDPOINT` in `js/modules/forms.js` |
| Reviews | `#reviewsTrack` in `index.html`; also update the count (39) and rating in the hero, the score card and the JSON-LD |
| Job photos | Add 600×800 + 1200×1600 WebP files to `images/jobs/` and copy one `<li>` in `#jobsTrack` |
| Pest library text | `#panel-house`, `#panel-yard` and `#panel-damage` in `index.html` |
| Colors | Tokens at the top of `css/base.css` (`--plum-*`, `--gold-*`, `--cream-*`) |

## Animations

Everything that moves is in `css/motion.css`. The animations are built to stay fast:

- They only animate `transform` and `opacity`, so the GPU does the work and the layout never moves.
- Scroll animations run once, when the section is on screen.
- Loops (marquee, photo strip, reviews, the spider, the walking ant) pause while off screen.
- Visitors with "reduce motion" turned on see the final state with no movement.

In headless Chrome, frame times while scrolling the whole page were the same with the animations on as with them off. There were no long frames (over 50 ms).

## Wording rules (California pest control ads)

These follow 16 CCR §1999.5. Keep them when editing text:

- Never call treatments "safe", "non-toxic", "harmless" or "pet-safe".
- Never write "EPA approved" or "approved by the SPCB".
- Don't make green or organic claims unless the owner can back them up.
- Don't promise that a termite treatment covers the whole structure.
- No prices on the site (owner's choice). Every job starts with a free inspection.

## Optional: photo gallery from Google Drive

The jobs strip uses fixed photos. If the owner wants to add photos without editing code, the shared "Website galleries" Google Drive setup used on other sites can be added later. That needs a Drive folder and this site's domain added to the API key.
