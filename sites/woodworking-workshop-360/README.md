# Custom woodworking company: walk the workshop in real 360°

**Tier:** High-end 3D · **Industry:** Furniture

A five-page Node.js site for a custom furniture, kitchen and door maker. Scrolling walks you through a real 360° workshop: the timber store, the machine room, the bench and the daylit finishing loft, with a caption for each step. Below: a depth-3D finishing photo, services with "from" prices, a pinned strip of recent work, a twelve-week process timeline, a filterable portfolio with a lightbox, an interactive 360° tour, and a quote form with budget, timeline and photo upload.

**Live demo:** https://calvyrn.github.io/portfolio/sites/woodworking-workshop-360/

| Desktop | Phone |
|---|---|
| ![Desktop](screenshots/desktop.jpg) | ![Phone](screenshots/mobile.jpg) |

**Why it matters:** A custom shop sells trust in its hands and its space. Walking the actual workshop, seeing prices up front and sending photos of the room with the first message turns browsers into qualified quote requests.

**Design:** Besley with Schibsted Grotesk; ebonized oak, linseed paper and a carpenter's chalk-line blue taken from the logo. The chalk line "snaps" across each chapter as you scroll.

**How it is built:** Express 5 + EJS app (quote form emailed with Nodemailer, photo attachments checked by their bytes, honeypot, rate limit, 52 tests), exported to static HTML for this demo, so the form here sends nothing. One brand file re-themes it from the client's logo. The 360° views are real equirectangular photographs (Poly Haven, CC0) mapped inside a sphere in Three.js; scrolling drives the camera and crossfades between rooms. Brand names and readable signs were painted out of the machine-shop panorama. The "3D photo" effect displaces a dense mesh with a depth map estimated from the real photo. Engine based on [`shared/realview.js`](../../shared/realview.js), redrawing only when the view changes.

The business, projects, prices and phone numbers (555 numbers) are fictional placeholders. Project photos are stand-ins. Photos: Poly Haven (CC0) and Unsplash.

---
Want this for your business? **info@calvyrn.com** · [calvyrn.com/contact.html](https://calvyrn.com/contact.html)
