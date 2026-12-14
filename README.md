# ninajustin.com — alternative design B: “The Studio”

Same sitemap, copy, images, page files and WordPress template mapping as `../site/` (design A), so the client can compare the two directions page for page. Design B was rebuilt from scratch on pentagram.com's grammar, set in Nina's brand identity.

## The idea

pentagram.com's structure, Nina's materials:

| Pentagram | Here |
|---|---|
| Serif wordmark, plain nav on the right | The blue `naj` signature on its own; six plain nav links |
| Front page opens on a full-bleed featured project with a small white caption | Full-bleed rotator: Nina, Strategic Advisory, Speaking, Books & Writing (auto-advances, has a pause control, stops when motion is reduced) |
| Uneven image grid, black title + grey line under each image | “Work with Nina” grid, same tile anatomy everywhere (Related, Ideas, Writing) |
| One plain sans at a few sizes (16 / 32 / 52px) | Montserrat 500/400 (Gotham stand-in) at 16 / 19 / 32 / 64 / 120px |
| Full-width dark section for News | The Human Advantage™ on electric blue; Ideas & Perspectives on ink |
| Project page: big title, full-bleed image, 32px paragraphs, Client/Sector list | Detail pages: title, full-bleed image, large reading text, image sequence, meta list, Related |
| Sticky “We design ___ for ___” pill | Sticky “Let’s talk about ___ →” pill: a real form that opens Contact with that enquiry type already selected |

Playfair is used only for Nina's own voice: her name, her quotes and the book title. Blue is used only for one full band per page, the logo, and hover/focus states. Speaking is a dark page from top to bottom; Advisory has blue bands; *The Home Within* has its title in Playfair, so the two offerings never look alike.

## Preview

Internal links leave out `.html` (`./about`, `../contact`), as GitHub Pages serves `about.html` at `/about`. Preview with a server that resolves those URLs:

```bash
cd site-alt
npx serve .
# open the URL it prints
```

`python3 -m http.server` opens the home page but its links to other pages give 404s.

## Editing header/footer and checks

```bash
python3 ../scripts/sync_partials.py site-alt
python3 ../scripts/check.py site-alt
```

Markup has no inline styles; utility classes are at the top of `assets/css/main.css`. Yellow tags in the UI mark content the client still has to supply.
