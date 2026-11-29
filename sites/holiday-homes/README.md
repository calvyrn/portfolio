# Holiday homes company with live dates and an owner income estimator

**Tier:** High-end 3D · **Industry:** Hospitality

Scroll through four holiday homes in real 360° photos, from a glass cabin in the Hatta mountains to a Business Bay studio. Search by dates and guests, see the full price with cleaning, tourism fee and VAT, pick nights on a live calendar, and estimate what an owner's apartment could earn.

**Live demo:** https://calvyrn.github.io/portfolio/sites/holiday-homes/

| Desktop | Phone |
|---|---|
| ![Desktop](screenshots/desktop.jpg) | ![Phone](screenshots/mobile.jpg) |

**Why it matters:** Hosts and holiday-home operators lose 14-15% of every booking to platform fees. A site that shows every room in 360° and prices the whole stay up front gives guests a reason to book direct, and the income estimator brings in new owners.

**Design:** Instrument Serif with Onest; sand, oasis green and sun gold. Real 360 photos, scroll director, live availability, calendar pricing, owner estimator.

**How the 3D works:** the 360° views are real equirectangular photographs (Poly Haven, CC0) mapped inside a sphere; scrolling drives the camera and crossfades between rooms. The "3D photo" effect takes a real photo, estimates its depth with Depth Anything V2 (run offline), and displaces a dense mesh so the camera can move through it. Shared engine: [`shared/realview.js`](../../shared/realview.js).

The business, people, prices, reviews and phone numbers (555 numbers) are fictional placeholders. Photos: Unsplash.

---
Want this for your business? **info@calvyrn.com** · [calvyrn.com/contact.html](https://calvyrn.com/contact.html)
