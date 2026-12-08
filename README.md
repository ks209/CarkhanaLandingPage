# Carkhanaa — Website (standalone frontend)

**Your cafe, beyond tables.** A static, dependency-free site: HTML5, CSS3 and vanilla JavaScript. No build step, no backend, no API keys. Fonts are self-hosted.

## File structure

```
carkhanaa-website/
├── index.html          Homepage (hero, intro, 3 experiences, how it works, customer, cafés, vision, CTA)
├── experiences.html    /experiences: Virtual Drive-Thru, In-Drive, Car Dine, how experiences work
├── for-cafes.html      /for-cafes: why, opportunities, how joining works, enquiry form, FAQs
├── about.html          /about: why it matters, opportunity, network vision, future
├── privacy.html        Placeholder (noindex), awaiting legal copy
├── terms.html          Placeholder (noindex), awaiting legal copy
├── styles.css          Complete design system (tokens, components, responsive, reduced motion)
├── script.js           Header, mobile menu, reveals, parallax, journey line, sub-nav, form
└── assets/
    ├── fonts/          Manrope (variable) + Instrument Serif italic, woff2, SIL OFL
    └── images/         Placeholder campaign scenes (SVG), og-image.png, favicon.svg
```

## Run locally

Any static server works:

```bash
cd carkhanaa-website
python3 -m http.server 8000        # then open http://localhost:8000
# or: npx serve .
```

Double-clicking `index.html` also works, but use a server to test fonts and the form properly.

## Clean URLs

The brief asks for `/experiences`, `/for-cafes` and `/about`. Files are flat (`experiences.html`) so the site runs from any folder or `file://`. On your host, map clean URLs to them:

- **Netlify / Cloudflare Pages / Vercel:** serve `.html` files at extensionless paths by default (or enable "pretty URLs").
- **Nginx:** `try_files $uri $uri.html $uri/ =404;`
- **Apache:** `RewriteCond %{REQUEST_FILENAME}.html -f` → `RewriteRule ^(.*)$ $1.html [L]`

Canonical and Open Graph URLs already use `https://carkhanaa.in/experiences` and so on. If you prefer extensionless links inside the HTML, find and replace `experiences.html` → `/experiences` (and the same for the others) once the rewrites are live.

## Images to replace

Every image is an art-directed **placeholder** (marked `PLACEHOLDER · …` in its corner), so no area is ever blank. Replace each with licensed or commissioned photography at the same path. Easiest is to keep the file name and change the extension in the HTML, e.g. `hero.svg` → `hero.jpg` (export WebP/AVIF + JPEG, ~2400px wide for full-bleed, ~1600px otherwise, quality 70–80).

| File | Used on | Brief for the photograph |
|---|---|---|
| `hero.svg` | Home hero | Contemporary café exterior, stylish car parked in foreground, golden hour. Keep the left 55% calm for the headline. |
| `intro-from-car.svg` | Home intro, About | View from inside a car through the windscreen towards a café; coffee on the dashboard. |
| `drive-thru.svg` | Home exp 01, Experiences hero + chapter, For Cafés | Car approaching / collecting an order at a modern café window. |
| `in-drive.svg` | Home exp 02, Experiences, For Cafés | Café staff handing a takeaway bag or coffee through a parked car window. |
| `car-dine.svg` | Home exp 03, Experiences, For Cafés | Friends enjoying café food inside a parked car near a café, dusk. |
| `customer.svg` | Home customer section (portrait 7:8) | Someone enjoying coffee or food in a parked car, natural light. |
| `cafe-exterior.svg` | Home partner section, For Cafés hero | Beautiful independent café exterior, daylight, parking out front. |
| `vision-street.svg` | Home vision, About hero | Urban street of cafés at dusk, cars along the kerb. Wide 16:9+. |
| `route-map.svg` | How it works (background texture, 35% opacity) | Optional: dark aerial street map. Can stay as is. |
| `og-image.png` | Social sharing (1200×630) | Regenerate from the final hero photo, keeping the headline. |

Regenerate `og-image.png` once the real hero exists. Update `alt` text in the HTML if a photo's content differs from the description.

## Partnership form → backend

The form validates fully on the client (required fields, Indian / international phone, email, experience choice, 1,000-character message) and has loading, success and error states.

**Until connected, nothing is sent.** On submit, visitors are told plainly that online submission isn't live yet and are offered a pre-filled email to `hello@carkhanaa.in`.

To connect, open `script.js`:

```js
const CONFIG = {
  endpoint: null,            // ← set to e.g. "https://api.carkhanaa.in/partner-enquiries"
  method: "POST",
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  ...
};
```

With an endpoint set, `submitPartnerEnquiry(data)` POSTs this JSON and shows the "received" message on any 2xx response:

```json
{ "cafeName": "", "contactName": "", "city": "", "location": "", "phone": "", "email": "",
  "experience": "virtual-drive-thru | in-drive | car-dine | multiple", "experienceLabel": "",
  "message": "", "source": "carkhanaa.in/for-cafes", "submittedAt": "ISO-8601" }
```

Test the error UI any time with `for-cafes.html?form=error`.

## Backend integrations you can connect later

1. **Partner enquiry endpoint** (above): store in a CRM or database, send a notification email, send an auto-reply to the café.
2. **Spam protection** for the form: honeypot field, server-side rate limiting, or a privacy-friendly CAPTCHA (e.g. Cloudflare Turnstile).
3. **Customer "Explore Carkhanaa" destination:** CTAs currently go to `experiences.html`. Point them at the café discovery / ordering app or a waitlist when ready.
4. **Café discovery and menus:** a participating-cafés listing or map, if you want it on the marketing site.
5. **Analytics and consent:** add your analytics script and a cookie banner if required.
6. **Legal copy:** fill `privacy.html` and `terms.html`, and remove their `noindex`.
7. **Sitemap and robots.txt** once the final URLs are live.

## Design system notes

- **Colours:** `#F2721C` orange, `#1E1E1E` charcoal, `#F3F0E9` ivory, `#FFFFFF`, `#737373` secondary, `#E8E4DC` borders. For WCAG AA, small orange text on light grounds uses `#B4510E` (`--orange-ink`), secondary text on ivory uses `#686868`, and primary buttons use charcoal text on orange.
- **Type:** Manrope for UI, body and headlines; Instrument Serif italic only for editorial accents.
- **Motion:** staggered hero entrance, image clip reveals, subtle parallax (desktop only), animated journey route, a moving experience ribbon and arrow nudges. `prefers-reduced-motion` turns all of it off.
- **Accessibility:** skip link, semantic landmarks, one `h1` per page, keyboard-trapped mobile menu (Esc closes), visible focus rings, labelled form controls with live error messages, 44px+ touch targets.
