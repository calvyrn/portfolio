# Furniture maker with a real-time 3D table configurator

**Tier:** High-end 3D · **Industry:** Furniture

The home page is a live 3D dining table. Scrolling moves the camera around it: the edge, then a leg-and-apron corner where the mortise and tenon pull apart (with the drawbore pin drawn out) and close again, then the boards of the top. At the end of the scroll the configurator opens: walnut, white oak, cherry or maple with real scanned grain, square or live edge, tapered legs, trestle or steel sled, three finishes, length, width and seats. The price range and lead time update as you go, "How this price is built" shows every line, and **Get a quote for this design** carries the exact table into the quote form. Also: About, a filterable gallery with a lightbox, Services with "from" prices and a process timeline.

**Live demo:** https://calvyrn.github.io/portfolio/sites/woodworking-configurator-3d/
**Source (Express 5 app with tests and deployment guide):** https://github.com/intisarahmad101-sys/intisar-portfolio/tree/main/web-apps/woodworking-configurator-3d

| Desktop | Phone |
|---|---|
| ![Desktop](screenshots/desktop.jpg) | ![Phone](screenshots/mobile.jpg) |

![The joint pulled apart](screenshots/joint.jpg)

**Why it matters:** A custom table is a $5,000 decision made from a description. Letting the buyer see their own table, in their wood and size, with an honest price range, and then send that exact design with the quote request, turns browsing into a qualified lead the shop can price in one call.

**Design:** Cormorant Garamond with Geist; blackened steel, verdigris and limewash, built around the logo (a vise holding a board). Three.js table modelled in code with real mortise cavities, PBR wood from Poly Haven scans, studio light built in code, soft shadows, damped scroll-driven camera, labels pinned to 3D points, Lenis. Three.js loads on first interaction behind a pre-rendered poster of the same scene. This folder is the static export of the Node.js app: the form validates with the same rules as the server but sends nothing. Lighthouse mobile: Performance 95 (home), Accessibility 100, Best Practices 100, SEO 100.

The business, prices, phone number (a 555 number) and email (example.com) are fictional. There are no reviews, ratings or client names on the site. Wood textures: Poly Haven (CC0). Shop photos: Unsplash. Gallery renders come from the site's own 3D engine.

---
Want this for your business? **info@calvyrn.com** · [calvyrn.com/contact.html](https://calvyrn.com/contact.html)
