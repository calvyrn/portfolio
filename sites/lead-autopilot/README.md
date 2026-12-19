# Lead autopilot

A lead-to-CRM automation for a home-services company, shown two ways:

- `index.html` is an interactive demo. Submit a website enquiry and watch every step of the workflow run, with the real input and output JSON for each step.
- `workflow.n8n.json` is the n8n workflow that does the same job in production.

Northline Heating & Air is a fictional company. The demo page sends nothing: emails, SMS, Slack posts and CRM writes are simulated in the browser, and all phone numbers are 555 numbers. Timings shown in the page are simulated latencies.

Demo by Intisar Ahmad, Calvyrn.

## What it does

1. A visitor fills in the enquiry form on the website.
2. The workflow cleans the data, checks whether this person is already in the CRM, and checks the ZIP code and opening hours.
3. The lead is scored from 0 to 100, with the reasons listed, and sent down one of four branches: hot, warm, out of area, or spam.
4. The contact is created or updated in the CRM. One person never becomes two records.
5. The lead gets a personalised reply by email and SMS within seconds.
6. Hot leads are posted to the owner's Slack channel with the reasons and a number to call.
7. Follow-ups are scheduled for day 1, 3 and 7, and stop when the lead replies or books.
8. Every run is logged.

If the CRM is down, the write is retried with increasing waits. If it still fails, the lead is saved to a fallback queue, the owner is told, and the customer still gets a reply.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The demo. One self-contained file, no backend, works on GitHub Pages or from disk. |
| `workflow.n8n.json` | The importable n8n workflow. |
| `README.md` | This file. |
| `tools/build_workflow.py` | Generates `workflow.n8n.json`, validates it, and embeds a copy in `index.html` for the "View the n8n workflow JSON" dialog. |
| `tools/test_demo.py` | Browser tests for the demo (Playwright for Python). |
| `shot-desktop.png`, `shot-mobile.png` | Screenshots from the test run. |

## Using the demo

Open `index.html`. The four sample leads each take a different branch:

| Sample | Result |
| --- | --- |
| Emergency, no heat | Hot. CRM record, email and SMS, owner alert, follow-ups. |
| Price shopper | Warm. CRM record, pricing reply, follow-ups, no owner alert. |
| Spam or bot | Quarantined. No CRM record, no reply, logged only. |
| Out of area | CRM record marked out of area, a polite decline by email, no SMS, no follow-ups. |

Things to try:

- Send the same sample twice. The CRM row is updated (the "Seen" count goes up) and the follow-up sequence is not duplicated.
- Turn on "CRM is down" and send a lead to see the retries, the fallback queue and the owner notice. Turn it off and press "Replay to CRM".
- Select any step to see its input and output. The classify step lists every scoring rule that fired, with the words that triggered it.

The scoring in the demo page is a rule engine written in JavaScript. No remote model is called from the page.

## Importing the workflow into n8n

1. In n8n, create a new workflow and choose **Import from file**, or copy the JSON from the demo page and paste it onto the canvas.
2. Connect credentials. The workflow only contains placeholder names: OpenAI, CRM API key (HTTP header auth), Gmail, Twilio, Slack and Google Sheets.
3. Replace the placeholder CRM URLs (`crm.example.com`), the spreadsheet ID and the Twilio sender number.
4. Edit the ZIP list and opening hours in **Enrich lead**, and the reply wording in **Build reply messages**.
5. Point the website form at the Webhook node's production URL and activate the workflow.

The Google Sheet needs two tabs: `Lead log` and `CRM fallback queue`, with a header row matching the column names in the two Sheets nodes.

## Node by node

**Intake**

- **New website enquiry** (Webhook): receives the form POST at `/webhook/northline-lead`.
- **Normalize fields** (Edit Fields): trims names, lower-cases the email, strips the ZIP to digits, stamps the received time.
- **Validate payload** (Code): checks each field, formats the phone as E.164, and builds two keys: `dedupeKey` (email and phone) and `submissionId` (a hash of the person, the message and a 10-minute window).
- **Payload valid?** (IF): invalid payloads get **Reply 400 to website** and stop. Valid ones get **Reply 200 to website** straight away, so the visitor never waits on the rest of the flow.
- **Drop repeat submissions** (Remove Duplicates): drops a `submissionId` that was already processed in an earlier execution, which covers double clicks and webhook retries.

**Understand the lead**

- **Enrich lead** (Code): service-area check against the ZIP list, opening-hours check in the company's time zone, disposable email domain check, link count.
- **Classify lead (OpenAI)**: a chat call with a system prompt that defines the scoring rules and a strict JSON reply (intent, urgency, score, spam score, safety flag, reasons with quoted evidence). The enquiry text is passed as data, and the prompt tells the model not to treat it as instructions.
- **Score and route** (Code): validates the model reply and clamps the numbers. If the reply is missing or malformed, a built-in rule-based scorer takes over. The route is decided here in code, in a fixed order: spam, then service area, then score. The model never decides the service area.
- **Route by lead type** (Switch): four named outputs: `hot`, `warm`, `out_of_area`, `spam`.

**Save it**

- **CRM: upsert contact** (HTTP Request): one call that creates or updates the contact, matched on email or phone, with an `Idempotency-Key` header. It has an error output.
- **Plan retry**, **Retries left?**, **Wait before retry**: the backoff loop. Failed calls wait 1, 2 and 4 seconds and try again.
- **Save to fallback queue** (Google Sheets) and **Tell owner: CRM is down** (Slack): run only after the third retry fails. The flow then continues to the reply.
- **Log spam** (Google Sheets): spam is logged and goes no further.

**Respond**

- **Build reply messages** (Code): fills the email and SMS templates from the lead data. Customer-facing text comes from templates, not from a model, so the wording is predictable and approved in advance.
- **Send reply email** (Gmail), **Text this lead?** (IF), **Send SMS (Twilio)**: out-of-area leads get the email only.
- **Hot lead?** (IF) and **Alert owner: hot lead** (Slack): the alert carries the score, the top reasons, the message and the number to call.
- **Log run** (Google Sheets): one row per lead, including seconds from submission to reply.

**Follow up**

- **Needs follow-up?** (IF): hot and warm leads only.
- For each of day 1, 3 and 7: **Wait**, **read CRM status** (HTTP Request), **still open?** (IF), **send follow-up** (Gmail). If the contact is marked Booked, Replied, Won, Lost or Unsubscribed, the sequence ends.

**Errors**

- **On workflow error** (Error Trigger) and **Tell owner: workflow failed** (Slack): set this workflow as its own error workflow in Workflow settings, or move these two nodes into a shared error workflow.

## Adapting it to your CRM

Only two kinds of node talk to the CRM: **CRM: upsert contact** and the three **read CRM status** nodes. Replace them and leave the rest alone.

**HubSpot**
Use the HubSpot node (Contact, Create or Update), which matches on email, or call `POST /crm/v3/objects/contacts/batch/upsert` with `idProperty: email`. Map `status` to Lead Status and store `score` and `intent` in custom properties. For the status check, read the contact by email and look at Lead Status or the associated deal stage. For hot leads, add a HubSpot Deal or Task node after the Slack alert.

**GoHighLevel**
Use `POST /contacts/upsert` with the location ID; it matches on email and phone according to the location's duplicate settings. Write `route` as a tag (`hot`, `warm`, `out-of-area`) and `score` to a custom field. You can either keep the follow-up emails in n8n or add the contact to a GoHighLevel workflow and delete the Wait nodes. For the status check, read the contact and test for a `booked` tag or an opportunity stage.

**Airtable**
Use the Airtable node with the **Create or update** (upsert) operation and choose Email as the field to match on. Add fields for Status, Score, Intent, Last message and Last seen. For the status check, use Search records with `{Email} = '...'`.

**Google Sheets**
Use the Google Sheets node with **Append or Update Row** and Email as the column to match on. This is the cheapest option and works well up to a few thousand contacts. For the status check, use Get Rows filtered on Email. Sheets has per-minute quotas, so keep the retry settings.

If your CRM matches on email only and you also need phone matching, add a search-by-phone call before the upsert and pass the found ID into it.

## Reliability notes

- **Dedupe.** Contacts are matched on email or phone before writing, so a returning customer updates their existing record. Submissions are counted on the record instead of creating duplicates.
- **Idempotency.** Each submission has a stable `submissionId`. The Remove Duplicates node drops repeats of the same submission, and the CRM call sends the ID as an `Idempotency-Key` header for CRMs that support it. Running the same payload twice does not send two replies.
- **Retries.** The CRM write retries three times with waits of 1, 2 and 4 seconds. Gmail and the CRM status reads use n8n's built-in retry. Slack, Twilio and logging are set to continue on error, so a failed notification never blocks the customer reply.
- **Fallback queue.** If the CRM is still failing, the full lead payload is appended to the `CRM fallback queue` sheet and the owner is told. Replay is a small scheduled workflow that reads rows where `replayed` is `no`, calls the same upsert, and marks them done. It is not included in this file.
- **Model failure.** If the OpenAI call fails or returns something unusable, the rule-based scorer in **Score and route** scores the lead. The `classifier` column in the log shows which one was used.
- **Guardrails on the model.** The model scores and explains; it does not write customer messages, and it does not decide spam on its own when hard signals are present, or the service area at all.
- **Fast acknowledgement.** The website gets its 200 response before any slow step runs.
- **Error workflow.** Anything unhandled reaches the Error Trigger and is posted to `#ops-alerts` with the failing node and a link to the execution.
- **Follow-ups respect the customer.** Each send reads the CRM first and stops on a reply, a booking or an unsubscribe. SMS replies include an opt-out line. Check the consent and messaging rules that apply to you (for example TCPA and A2P 10DLC registration in the US) before turning on SMS.
- **Long waits.** n8n stores waiting executions in its database, so the day 1, 3 and 7 waits survive restarts. For high volume, move follow-ups to a scheduled workflow that queries the CRM for contacts due a message.

## Development

```
python3 tools/build_workflow.py   # regenerate workflow.n8n.json and the copy embedded in index.html
python3 tools/test_demo.py        # run the browser tests and refresh the screenshots
```

The workflow file is generated, so edit `tools/build_workflow.py` rather than the JSON. The build fails if a connection or an expression refers to a node name that does not exist.
