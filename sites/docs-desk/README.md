# Docs desk

A private "chat with your documents" assistant that runs entirely in the browser. It answers questions by quoting the documents word for word, shows a numbered citation on every sentence, and declines when the documents do not cover the question.

Demo by Calvyrn (Intisar Ahmad). The sample company, Brightwell Logistics, and its four documents are fictional.

## Run it

Open `index.html`. There is no build step and no server. The page can be hosted as-is on GitHub Pages or any static host.

Network use at runtime is limited to Google Fonts and, only when a PDF is added, pdf.js from cdnjs. Documents a visitor adds are read and indexed in the browser tab and are never sent anywhere.

## What the demo does

| Area | Behaviour |
| --- | --- |
| Sample workspace | Four documents (employee handbook excerpt, returns and refunds policy, shipping SLA, vendor onboarding checklist), 32 passages in total |
| Adding documents | Paste text, or choose/drop `.txt`, `.md` or `.pdf` files. PDF text is extracted with pdf.js; scanned or unreadable PDFs produce a clear message instead of a silent failure |
| Answers | Up to three sentences copied verbatim from the best passages, each with a citation chip |
| Citations | Clicking a chip opens the source document scrolled to the passage, with the quoted sentence highlighted |
| Refusal | When the best passage scores below the threshold, the answer is "I can't find that in these documents", followed by the nearest passages |
| Inspector | The question terms after normalisation, the top five passages with keyword and vector score parts, and the sentences chosen with the reason for each |
| Evaluation | Twelve fixed questions run through the live pipeline: hit@1 and hit@3 on ten in-scope questions, and a refusal check on two out-of-scope questions |
| Workspace | Document list with passage counts, search-as-you-type inside documents, remove a document, clear the workspace (both with undo), conversation history for the session |

Nothing in the demo writes new sentences. Every sentence in an answer is a span of a document, located by character offsets, which is why a citation can highlight the exact text.

## Architecture

```
document text
   │  parse: headings, paragraphs, list items (character offsets kept)
   ▼
sentences ──► chunks: one section at a time, 120 to 180 words,
   │                  about 40 words of overlap when a section is split
   ▼
index
   ├─ keyword: BM25 over stemmed terms (heading terms counted twice)
   └─ vector:  TF-IDF over hashed character 3- to 5-grams, 2,048 dimensions
   ▼
question ──► normalise (lower-case, stop words removed, light stemming)
   ▼
hybrid score per chunk = 0.7 × keyword + 0.3 × vector
   ▼
top score < 0.40 ? ──► decline and show the nearest passages
   ▼
sentence selection from the top three passages ──► quoted answer + citations
```

### Chunking

The parser recognises Markdown headings, plain-text headings (a short line on its own without closing punctuation) and list items. Chunks never cross a heading. Inside a section, sentences are packed until the chunk reaches the 120 to 180 word range; the next chunk repeats the last sentence or two (up to about 40 words) so a fact that sits on a boundary is still retrievable. Sections shorter than the target stay whole, which is the case for most sections of the sample documents.

### Scoring

- **Keyword part.** BM25 (k1 = 1.2, b = 0.75). Each question term can contribute at most its own inverse-document-frequency weight, and the total is divided by the sum of those weights. The result reads as "how much of the question, weighted by how rare each word is, does this passage cover", on a 0 to 1 scale. A rare word that appears nowhere in the workspace therefore pulls the score down sharply, which is what drives the refusal path.
- **Vector part.** Each passage and sentence becomes a sparse TF-IDF vector over hashed character n-grams. The signal is the cosine similarity between the question and the closest sentence in the passage. It rewards word-form variation (deliver, delivery, delivered) that exact keyword matching misses. It is a lexical vector, not a learned embedding, and does not understand synonyms.
- **Hybrid.** `0.7 × keyword + 0.3 × vector`. The answer threshold is 0.40.

### Answer selection

Sentences from the top three passages are scored on weighted coverage of the question terms, n-gram similarity, the score of the passage they come from, and a small bonus for containing a figure when the question asks for one ("how many", "when", "what is the fee"). The best sentence is always quoted; up to two more are added when they score close to it. Sentences are shown in passage rank order, then document order.

### Safety of document text

Document content is treated as data. It is inserted into the page only as text nodes, never as HTML, so a pasted document cannot inject markup or scripts.

## Checks that were run

Scripted in a headless browser at 1366×860 and 390×844 (58 assertions, all passing):

- no page or console errors, no horizontal overflow in any view;
- five questions with known answers cite the correct document and contain the expected fact;
- two out-of-scope questions are declined and show the nearest passages;
- every quoted sentence equals the text at its recorded offsets in the source document;
- a citation click opens the reader with the exact sentence highlighted and in view;
- a pasted document is chunked (a 400+ word section splits into overlapping chunks) and answers a question only it covers;
- a text PDF is read through pdf.js and a broken PDF produces a readable error;
- the evaluation tab reports **hit@1 10/10, hit@3 10/10, declined correctly 2/2** on the sample workspace.

These numbers describe this small sample set, where questions share vocabulary with the documents. They are a demonstration of the measurement method, not a claim about performance on other documents.

## How a production build maps to this demo

| Demo (in the browser) | Production build |
| --- | --- |
| Heading-aware chunking in JavaScript | The same chunking rules in an ingestion worker, with loaders for PDF, Word, HTML, Confluence, Google Drive or SharePoint, plus OCR for scans |
| BM25 over stemmed terms | Full-text search in PostgreSQL (`tsvector`) or the sparse side of Qdrant |
| Hashed n-gram TF-IDF vectors | Learned embeddings (for example OpenAI `text-embedding-3` or an open model) stored in pgvector or Qdrant |
| Weighted sum of the two scores | Hybrid retrieval with reciprocal rank fusion, followed by a cross-encoder reranker on the top 20 to 50 passages |
| Quoted sentences as the answer | An LLM (OpenAI or Claude) writes the answer from the retrieved passages only, and must attach a passage ID to every claim; the same citation chips open the same source view |
| Score threshold for refusal | Threshold on the reranker score, plus an instruction and a check that the model answers "not found" when the passages do not support an answer |
| Everything visible to everyone | Access control: each chunk carries the permissions of its source document, and retrieval filters by the signed-in user's groups before anything reaches the model |
| Twelve-question evaluation tab | A maintained evaluation set of 50 to 200 real questions with expected sources and reference answers; retrieval hit rate, citation accuracy, groundedness and refusal rate tracked on every change |
| In-memory index, lost on tab close | Persistent storage, incremental re-indexing when documents change, audit log of questions and sources |
| No server | API service with authentication, rate limits, logging without document content where required, and deployment in the client's cloud or region |

The parts that carry over unchanged are the ones a client can see in this demo: answers tied to exact source passages, a visible explanation of why a passage was chosen, a refusal instead of a guess, and a measured evaluation.

## Limitations of the demo

- Retrieval is lexical. A question phrased with words that do not appear in the documents (true synonyms or paraphrases, or a misspelt key term) may be declined even though the answer exists. Learned embeddings and a reranker address this in production.
- Answers are quotations, so a question that needs two facts combined or a yes/no judgement gets the relevant sentences, not a composed reply.
- Scanned PDFs have no text layer and cannot be read; complex PDF layouts (multi-column pages, tables) may extract in the wrong order.
- The index lives in memory. Closing or reloading the tab resets the workspace to the samples.
- The refusal threshold was tuned on the sample workspace. A client build tunes it on that client's evaluation set.

## Files

- `index.html`: the whole application (markup, styles, pipeline, sample documents)
- `README.md`: this file
- `shot-desktop.png`, `shot-mobile.png`: screenshots at 1366×860 and 390×844
