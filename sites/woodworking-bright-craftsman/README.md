# Woodworking company: bright, photo-led and built around its logo

**Tier:** Medium · **Industry:** Furniture

A five-page Node.js site for a custom woodworking company that only has a logo. The home page opens on a slow crossfade through four finished kitchens and dining rooms, then shows the four services with real photos and "from" prices, a sticky recent-work list, real wood-grain close-ups for five species, a before/after refinishing slider, a four-step process and written promises. The portfolio is a filterable masonry gallery whose lightbox tells each project's story, and the quote form takes project type, rooms, budget, timeline and photos.

**Live demo:** https://calvyrn.github.io/portfolio/sites/woodworking-bright-craftsman/

| Desktop | Phone |
|---|---|
| ![Desktop](screenshots/desktop.jpg) | ![Phone](screenshots/mobile.jpg) |

**Why it matters:** People hiring a woodworker buy with their eyes. Bright, real photos of finished rooms, prices up front and a form that asks for room photos turn browsers into quote requests the shop can price.

**Design:** Noto Serif Display with Plus Jakarta Sans; linen, natural oak and one spruce green taken from the butterfly-key logo. Photo-led, generous whitespace, no invented stats or reviews.

**How it is built:** Express 5 + EJS app (quote form emailed with Nodemailer, rooms and photo attachments checked on the server, honeypot, rate limit, 58 tests), exported to static HTML for this demo, so the form here sends nothing. One brand file re-themes it from the client's logo, and all text and projects live in two JSON files. WebP photos with `srcset`, portrait hero crops for phones, Lenis smooth scroll and a light GSAP headline reveal.

The business, projects, prices and phone number (555) are fictional. All 31 photos are real photographs from Unsplash, credited in the site footer; the "before" photo of the table is a digital edit of the "after" photo.

---
Want this for your business? **info@calvyrn.com** · [calvyrn.com/contact.html](https://calvyrn.com/contact.html)
