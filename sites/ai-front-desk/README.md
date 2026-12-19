# AI front desk: dental clinic demo

A working demo of a chat assistant that handles a clinic's front desk: it answers patient questions, checks the diary, books, moves and cancels appointments, captures leads and hands over to a person. The left side shows what the patient sees (website chat widget or a WhatsApp-style conversation). The right side shows what the assistant did for each reply: the intent it matched, the knowledge base passages it read, the tool it called, and the CRM record and calendar slot it wrote.

Demo by Calvyrn (Intisar Ahmad). Harbor Street Dental is a fictional clinic; its phone numbers, staff and address are invented.

## Run it

Open `index.html` in a browser. It is one self-contained file with no build step and no backend, so it can be hosted as-is on GitHub Pages or any static host. The only external request is for two web fonts from Google Fonts; the page falls back to system fonts if they are blocked.

## What is real in this demo

Everything below runs in the browser, on what the visitor types. Nothing is scripted in advance.

- **Knowledge base.** 27 FAQ and policy passages (hours, services, insurance, emergencies, fees, location, parking, cancellation and more), each in English and Spanish.
- **Retrieval engine.** Tokenising, stop-word removal, light stemming, a synonym map for query expansion, and BM25 scoring over the passages. The inspector shows the query terms, the top passages with their scores and the matched words.
- **Refusing to guess.** If the best passage scores under the threshold, or too few of the question's key words match, the assistant says it does not know and offers a handover to the team. It only ever answers with text from the knowledge base.
- **Intent and entity detection.** Rule-based scoring for booking, availability, rescheduling, cancelling, emergencies and handover, plus extraction of the service, day, part of day, time and booking reference from free text.
- **Booking with slot logic.** Open slots are generated from the clinic's opening hours for the next seven days, minus the lunch break and minus slots already taken. Visits of 60 minutes need two consecutive free slots. Name, phone and email are validated. Once a visit is booked its slot is no longer offered; rescheduling moves it and frees the old slot; cancelling frees it.
- **Lead capture and handover.** Call-back requests and handovers create records in the CRM table, with a CSV export shown as copyable text.
- **After-hours mode and Spanish replies.** Both are toggles; the assistant changes its greeting, handover wording and reply language accordingly.
- **Persistence.** Bookings and CRM records are kept in the browser's local storage so they survive a reload. "Reset demo" clears them.

## What is simulated

- The "taken" slots in the diary are sample bookings generated from a fixed hash, so the calendar looks realistic and stays the same between visits.
- No message, email or alert is sent anywhere. The assistant says so each time.
- The language understanding is keyword and rule based. It handles the phrasing a patient typically uses, but it does not understand paraphrases the way a large language model does, and a question that shares an important word with a passage can get that passage as its answer. That gap is exactly what the production version closes.
- Same-day visits are referred to the phone line; online booking starts from the next day.

## How the production version is wired

The flow shown in the inspector stays the same. Each browser-side part is replaced by a hosted service.

| Step in the demo | In production |
| --- | --- |
| Intent rules and entity extraction | An LLM (OpenAI or Claude) with a system prompt and tool definitions. The model decides when to answer, when to call a tool and when to hand over. |
| BM25 over 27 passages | Retrieval-augmented generation: the clinic's website, policies and price rules are chunked, embedded and stored in a vector database (for example pgvector, Pinecone or Qdrant), optionally combined with keyword search. The model answers only from retrieved passages and cites them. The "does not know" threshold stays in place. |
| `check_availability`, `book_appointment`, `reschedule_appointment`, `cancel_appointment` | Tool calls to the clinic's real calendar or practice management system (Google Calendar, Calendly, Cal.com, or the practice software's API), with a re-check at booking time so two people cannot take the same slot. |
| `capture_lead`, CRM table | Create or update the contact in the client's CRM (HubSpot, Zoho, GoHighLevel, Airtable or similar), with the conversation attached. |
| `handover_to_human` | An alert to the front desk in the channel they already use (WhatsApp, Slack, email), with a summary of the conversation, and a pause on automated replies while a person is handling it. |
| Website widget and WhatsApp-style view | The same assistant behind a website widget and the WhatsApp Business API (Meta Cloud API or a provider such as Twilio), so both channels share one knowledge base and one booking logic. |
| Orchestration | n8n workflows: an incoming-message webhook, the LLM step with tools, calendar and CRM nodes, reminders 48 hours and 2 hours before a visit, and error alerts. |
| Local storage | A database with conversation logs, so every answer can be traced to the passages and tool calls behind it, as the inspector does here. |

Production work also covers what a demo does not need: patient consent and data handling in line with the rules that apply to the clinic (HIPAA in the United States, GDPR in Europe), message templates approved by WhatsApp, rate limiting, monitoring, and a test set of real questions to check answer quality before launch.

## Files

- `index.html`: the demo (markup, styles and script in one file).
- `README.md`: this file.
- `shot-desktop.png`, `shot-mobile.png`: screenshots at 1366x860 and 390x844.

## Accessibility and quality notes

Light and dark themes, visible focus states, labelled inputs, 44px touch targets, keyboard-operable tabs and controls, error messages next to the field, and reduced-motion support. The page is marked `noindex, nofollow` because the business is fictional.
