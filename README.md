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
- [ ] **Google Drive photos.** The folder is connected; allow the live address on the API key (see "Photos from Google Drive").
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
    drive-jobs.js     the owner's photos from Google Drive, shown in that strip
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
| Job photos | From Google Drive (see "Photos from Google Drive"). The built-in ones: add 600×800 + 1200×1600 WebP files to `images/jobs/` and copy one `<li>` in `#jobsTrack` |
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

## Photos from Google Drive

The owner adds photos to a shared Google Drive folder, and "Our work" shows them on the next page load. No code change or redeploy.

- Folder: [`jobs`](https://drive.google.com/drive/folders/18lPm468OVGciwdBc7_7LcnOkxgmLrYH2), inside "Emery Pest Control - Website photos". Only photos straight in `jobs` show. Everything else in the main folder (`raw`, other images) and `jobs/full` is ignored.
- Up to 20 photos (`MAX_PHOTOS` in `js/modules/drive-jobs.js`), newest upload first. Older ones stop showing but stay in the folder.
- The site's own ten photos are in the folder too, named after what they show (copies in `images/raw/upload-to-drive/`). They work like any other photo: rename one to change its caption, delete it to take it off the site. A photo still called `job-01.webp` … `job-10.webp` uses the caption from `index.html`; don't use those names for new photos.
- With fewer than 10 photos, the row repeats them so it still fills the screen.
- The caption is the photo's Drive description, else its file name: "Attic inspection.jpg" shows as "Attic inspection". Camera names like `IMG_1234`, and `job-…`, `ig-…` and `maps-…`, show no caption. A long name is cut with "…" on the card and shown in full in the viewer.
- Alt text: the caption, else "Photo from an Emery Pest Control service call".
- Videos and other files are ignored.
- If Drive is not connected, has no photos, or the request fails or takes over 8 seconds, the built-in photos stay. The browser console says why (`[Emery] Drive photos: …`).
- File names become text on the site, so the wording rules above apply to them too.

### One-time setup (developer)

1. **Folder** (done). In Google Drive, create "Emery Pest Control - Website photos" with a `jobs` folder inside.
   1. Share > General access: **Anyone with the link**, role **Viewer**. Photos added later inherit this.
   2. Open `jobs` > Share > add the owner's Google account as **Editor**, so they can add and delete photos.
2. **Connect** (done). In `index.html`, the folder link goes in `data-drive-folder` on `<ul class="jobs-track" id="jobsTrack">`. `data-drive-key` already has the shared "Website galleries" key.
3. **Allow this site.** In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), open the **Website galleries** key > Application restrictions > Websites, and add the live address, such as `emery-pest-control.vercel.app/*`. Do the same when the site moves to its own domain. Don't touch the "Browser key (auto created by Firebase)": it belongs to another app.
4. **Check.** Open the live site. If the Drive photos don't show, the console line says why: "Permission denied on the service" or "Requests from referer … are blocked" means step 3, "File not found" means the folder link or its sharing.

The key is visible in the page source, which is normal for a browser key: it only reads public Drive files, and only from the listed sites.

### For the owner (copy and send with the folder link)

> **To add photos to your website:** open the folder link, tap **+ New** (or **+** on your phone), choose **Upload**, and pick your photos. Refresh your website after a minute and they are there.
>
> **To write the words under a photo:** tap the three dots (**⋮**) next to it, choose **Rename**, and type what it shows, for example "Attic inspection". Keep it to 2 to 4 words. If you don't rename it, the photo shows with no words.
>
> **To remove a photo:** delete it from the folder.
