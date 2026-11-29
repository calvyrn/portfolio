# Holiday homes company with live dates, full pricing and an owner income estimator

**Tier:** High-end 3D · **Industry:** Hospitality

Six Dubai holiday homes, from a Burj Khalifa view apartment to a glass cabin in the Hatta mountains, brought to life in a scroll-driven 3D photo sequence. Each home has a full detail sheet: gallery, room specs, amenities, neighbourhood distances and house rules. Search by dates and guests, see the full price with cleaning, Tourism Dirham and VAT, pick nights on a live calendar, walk the cabin in a real 360° photo, and estimate what an owner's home could earn.

**Live demo:** https://calvyrn.github.io/portfolio/sites/holiday-homes/

| Desktop | Phone |
|---|---|
| ![Desktop](screenshots/desktop.jpg) | ![Phone](screenshots/mobile.jpg) |

**Why it matters:** Holiday-home operators lose about 15% of every booking to platform fees. A site that shows each home honestly, prices the whole stay up front and answers the practical questions gives guests a reason to book direct, and the income estimator brings in new owners.

**Design:** Instrument Serif with Onest; sand, oasis green and sun gold. Depth-3D photo sequence hero, line-by-line text reveals, home detail sheets with lightbox, real 360 cabin tour, live calendar pricing, owner estimator.

**How the 3D works:** the hero is a sequence of real photos, each with depth estimated by Depth Anything V2 (run offline); scrolling dollies the camera into one photo and crossfades to the next ([`shared/pro.js`](../../shared/pro.js)). The cabin tour is a real equirectangular 360° photograph (Poly Haven, CC0) mapped inside a sphere. Shared engine: [`shared/realview.js`](../../shared/realview.js).

The business, people, prices, reviews and phone numbers (555 numbers) are fictional placeholders. Photos: Unsplash.

---
Want this for your business? **info@calvyrn.com** · [calvyrn.com/contact.html](https://calvyrn.com/contact.html)
