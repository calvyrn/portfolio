# Custom joinery: walk through finished rooms in 360°

**Tier:** High-end 3D · **Industry:** Furniture

A five-page Node.js site for a custom woodworking company that only has a logo. Scrolling walks you through three bright, finished rooms in real 360° photos: a sunlit kitchen, a pine-lined attic room and a stair hall, with a caption card for each room that names the woodwork. Below: services with "from" prices, featured projects, a project timeline, the woods the shop uses (real grain photos), written craft promises and a quote call to action. The Portfolio page has an interactive 360° tour whose hotspots open a card about each piece, a filterable gallery and a lightbox with each project's story. The quote form takes project type, rooms, budget, timeline and photos.

**Live demo:** https://calvyrn.github.io/portfolio/sites/woodworking-showroom-360/

| Desktop | Phone |
|---|---|
| ![Desktop](screenshots/desktop.jpg) | ![Phone](screenshots/mobile.jpg) |

**Why it matters:** People hire a joinery shop for how the finished room will feel. Walking through finished rooms, seeing the woodwork named, the prices up front and the promises in writing, then sending the rooms and photos with the first message, turns browsers into quote requests the shop can price in one call.

**Design:** Noto Serif Display with Plus Jakarta Sans; linen, paper and honey oak with a deep green taken from the logo. Light throughout: frosted caption cards over bright rooms, no dark bands.

**How it is built:** Express 5 + EJS app (quote form emailed with Nodemailer, photo attachments checked by their bytes, honeypot, rate limit, 59 tests), exported to static HTML for this demo, so the form here sends nothing. One brand file re-themes it from the client's logo, and `npm run palette` suggests the colors from the logo file. The 360° views are real equirectangular photographs (Poly Haven, CC0) in a Three.js sphere; scrolling drives the camera and crossfades between rooms, and the viewer starts on the first scroll so the page opens fast. Signs and brand marks were painted out of the kitchen and attic panoramas. Engine based on [`shared/realview.js`](../../shared/realview.js).

The business, projects, prices and phone numbers (555 numbers) are fictional placeholders. Project photos are stand-ins from Unsplash; panoramas from Poly Haven (CC0).

---
Want this for your business? **info@calvyrn.com** · [calvyrn.com/contact.html](https://calvyrn.com/contact.html)
