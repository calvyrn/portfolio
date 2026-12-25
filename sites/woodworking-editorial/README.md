# Woodworking company, editorial edition: built around the logo

**Tier:** High-end 3D · **Industry:** Furniture

A five-page Node.js site for a custom woodworking shop, designed around its logo. The home page opens with the logo drawing itself and its colors blooming out into the page, then a pinned "How a piece is made" story where five real workshop photos move in depth as you scroll. Selected work scrolls sideways, every project has a case-study page (brief, wood, joinery, finish, a measured drawing that draws itself, shop photos), services show "from" prices, and the quote request is a four-step wizard. A Brand preview re-themes the whole site around three sample logos in real time.

**Live demo:** https://calvyrn.github.io/portfolio/sites/woodworking-editorial/
**Source (Express 5 app with tests and deployment guide):** https://github.com/intisarahmad101-sys/intisar-portfolio/tree/main/web-apps/woodworking-editorial

| Desktop | Phone |
|---|---|
| ![Desktop](screenshots/desktop.jpg) | ![Phone](screenshots/mobile.jpg) |

**Why it matters:** A shop that only has a logo needs a site that looks like it was made for that logo, not a template with a new name on it. Showing the client the site re-theming around different logos makes that promise visible, and the case studies and wizard turn visitors into quote requests with budget and size already answered.

**Design:** Cormorant Garamond with Familjen Grotesk; bone, sorrel and leaf green from the mark. Large serif type, asymmetric grids, figure captions and line drawings with dimensions.

**How the 3D works:** each workshop photo has a depth map estimated from the real photo (Depth Anything V2, run offline). A small WebGL shader shifts every pixel by its depth as the camera moves, and the next photo grows out of the current one from near to far. GSAP ScrollTrigger reads the scroll and Lenis smooths it. This folder is the static export of the Node.js app: the quote wizard validates with the same rules as the server but sends nothing.

Lighthouse mobile (home): Performance 99, Accessibility 100, Best Practices 100, SEO 100.

The business, projects, prices, phone number (a 555 number) and email (example.com) are fictional. There are no reviews, ratings or client names on the site. Workshop photos: Unsplash. Concept, design and build by Calvyrn.

---
Want this for your business? **info@calvyrn.com** · [calvyrn.com/contact.html](https://calvyrn.com/contact.html)
