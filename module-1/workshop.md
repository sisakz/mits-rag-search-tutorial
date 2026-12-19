# Module 1 Workshop: Make Your Documents Searchable

## Goal

Search six Markdown documents by meaning from the terminal.

---

## Task 1: Create the Project

### Step 1.1: Create the folders

```bash
mkdir knowledge-search
cd knowledge-search
mkdir src
```

### Step 1.2: Add the knowledge base

Copy the [`assets/knowledge`](./assets/knowledge) folder of this module into your project. Open one or two files: each has one `#` title and several `##` sections.

### Step 1.3: Create `package.json`

```bash
npm init -y
```

`package.json` describes your project: its name, its commands and the packages it needs. `-y` accepts the default answers.

Open the file and change the value of `type` to `module`:

```json
"type": "module"
```

Now Node.js understands `import` and `export`, which all files in this course use. The default, `commonjs`, is the older `require()` style.

> **Verify:** `npm pkg get type` prints `"module"`. If your npm version did not create a `type` line, run `npm pkg set type=module` to add it.

### Step 1.4: Install the packages

You need two packages:

- `openai` sends your texts and questions to the models. Gemini and Ollama both accept the OpenAI request format, so one package works for both.
- `@lancedb/lancedb` is the vector database. It stores the vectors and finds the closest ones. Its data is in a folder, so there is no server to run.

```bash
npm install openai @lancedb/lancedb
```

npm downloads them into `node_modules` and adds them to `dependencies` in `package.json`.

> **Verify:** `npm ls` lists both packages. Warnings about install scripts can be ignored.

---

## Task 2: Choose Your Model

### Step 2.1: Protect your key first

Create `.gitignore`:

```text
node_modules/
data/
.env
```

### Step 2.2: Create `.env.example`

```text
# Copy this file to .env and keep ONE of the two options active.
# After changing EMBED_MODEL, run "npm run ingest" again.

# Option A: Google Gemini (cloud)
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
LLM_API_KEY=paste-your-key-here
CHAT_MODEL=gemini-3.5-flash-lite
EMBED_MODEL=gemini-embedding-2

# Option B: Ollama (on your own computer)
# LLM_BASE_URL=http://localhost:11434/v1/
# LLM_API_KEY=ollama
# CHAT_MODEL=gemma4:e4b-it-qat
# EMBED_MODEL=embeddinggemma
# REASONING_EFFORT=none

# Optional: mixed use. Answers come from LLM_BASE_URL, embeddings from here.
# EMBED_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
# EMBED_API_KEY=paste-your-second-key-here
```

### Step 2.3: Create `.env`

```bash
cp .env.example .env
```

Now follow **one** of the two options.

### Option A: Google Gemini

1. Open [Google AI Studio](https://aistudio.google.com/apikey) and sign in.
2. Click **Create API key** and copy the key.
3. Paste it into `.env` as `LLM_API_KEY`.

> **Before you start:**
>
> - You must be 18 or over to use the Gemini API.
> - The free tier limits your number of requests. AI Studio shows your current limits.
> - Do not send confidential or personal data on the free tier.
> - If you turn on billing, this course should cost well under one dollar. Set a budget alert anyway.
> - The free tier is fine for trying the app on your own computer. Offering it to other people in the EEA, Switzerland or the UK requires the paid tier. See the [Gemini API terms](https://ai.google.dev/gemini-api/terms).

### Option B: Ollama

1. Install [Ollama](https://ollama.com/download) and start it.
2. Download the two models:

   ```bash
   ollama pull embeddinggemma
   ollama pull gemma4:e4b-it-qat
   ```

3. In `.env`, put `#` in front of the four option A lines, and remove it from the five option B lines.

> **Note:** 16 GB of memory is recommended. Without a graphics card, answers can be slow.

### Optional: Mixed Use

Skip this on your first run. The answers and the embeddings can come from two different providers. This helps if your favorite chat provider has no embedding model, like Anthropic.

Example: Claude writes the answers, Gemini makes the embeddings. These are the only active lines in `.env`:

```text
LLM_BASE_URL=https://api.anthropic.com/v1/
LLM_API_KEY=paste-your-anthropic-key-here
CHAT_MODEL=claude-haiku-5-5

EMBED_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
EMBED_API_KEY=paste-your-gemini-key-here
EMBED_MODEL=gemini-embedding-2
```

- Any provider with an OpenAI-compatible endpoint works the same way.
- The Claude API has no free tier. The smallest credit purchase is 5 dollars.
- Both providers see your data: one gets all documents and questions, the other gets the questions and the passages found.

> **Verify:** `.env` has exactly one active `LLM_BASE_URL` line.

---

## Task 3: Split the Documents into Chunks

A whole document covers many topics. A single section covers one, so it is easier to match to a question.

### Step 3.1: Create `src/chunk.js`

```js
// Splits one Markdown document into chunks: one chunk per "## " section.
export function chunkMarkdown(markdown, source) {
  const [intro, ...sections] = markdown.replaceAll('\r\n', '\n').split(/^## /m)
  const title = intro.match(/^# (.+)$/m)?.[1].trim() ?? source

  return sections.map((section) => {
    const [heading, ...body] = section.split('\n')
    return {
      source,
      title: `${title} - ${heading.trim()}`,
      text: body.join('\n').trim(),
    }
  })
}
```

The document title stays with each chunk. Without it, a section called "Booking" would not say what is being booked.

### Step 3.2: Try it

```bash
node -e "import('./src/chunk.js').then(m => console.log(m.chunkMarkdown('# Tools\n\n## Loans\n\nFive days.', 'tools.md')))"
```

> **Verify:** You see one object with the title `Tools - Loans` and the text `Five days.`

---

## Task 4: Turn Text into Vectors

### Step 4.1: Create `src/llm.js`

```js
import OpenAI from 'openai'

const { LLM_BASE_URL, LLM_API_KEY, EMBED_MODEL, EMBED_BASE_URL, EMBED_API_KEY } = process.env

// maxRetries: waits and retries when the free tier answers "429 Too Many Requests"
const connect = (baseURL, apiKey) => new OpenAI({ baseURL, apiKey, maxRetries: 5 })

const client = connect(LLM_BASE_URL, LLM_API_KEY)
// Optional: embeddings can come from a second provider, with its own key.
const embedClient = EMBED_BASE_URL ? connect(EMBED_BASE_URL, EMBED_API_KEY) : client

// Turns one text into one vector (an array of numbers).
async function embed(input) {
  const response = await embedClient.embeddings.create({ model: EMBED_MODEL, input })
  return response.data[0].embedding
}

// The prefixes tell the embedding model which side of the search it is looking at.
export const embedDocument = ({ title, text }) => embed(`title: ${title} | text: ${text}`)
export const embedQuery = (question) => embed(`task: search result | query: ${question}`)
```

The prefixes (`title: ... | text: ...` and `task: search result | query: ...`) are the format that both `gemini-embedding-2` and `embeddinggemma` expect. If you use another embedding model, check its documentation.

### Step 4.2: Try it

```bash
node --env-file=.env -e "import('./src/llm.js').then(async m => console.log((await m.embedQuery('When are you open?')).slice(0, 5)))"
```

`--env-file=.env` loads your settings from `.env`, so no extra package is needed.

> **Verify:** You see five numbers: the start of your first vector.

| Problem | Fix |
| --- | --- |
| `401`, or `400` with "API key" | Check the key in `.env`. In mixed use, check both keys. A new key can take a minute to become active. |
| `404` with a model name | The model was renamed or is not downloaded. Check the provider's model list, or `ollama list`. |
| `429` | You reached a free tier limit. Wait a minute and try again. |
| `Connection error` | Option A: check your internet connection. Option B: check that Ollama is running. |

---

## Task 5: Build and Search the Index

### Step 5.1: Create `src/store.js`

```js
import { connect } from '@lancedb/lancedb'

// Vectors from different embedding models cannot be compared,
// so every model gets its own table.
const TABLE = `chunks_${process.env.EMBED_MODEL.replace(/[^a-zA-Z0-9]/g, '_')}`

const db = await connect('data')

export async function saveChunks(rows) {
  await db.createTable(TABLE, rows, { mode: 'overwrite' })
}

export async function searchChunks(vector, limit = 4) {
  const tables = await db.tableNames()
  if (!tables.includes(TABLE)) {
    throw new Error('No index for this embedding model yet. Run "npm run ingest" first.')
  }
  const table = await db.openTable(TABLE)
  const rows = await table.vectorSearch(vector).distanceType('cosine').limit(limit).toArray()
  return rows.map(({ source, title, text, _distance }) => ({
    source,
    title,
    text,
    distance: _distance,
  }))
}
```

### Step 5.2: Create `src/ingest.js`

```js
import { readdir, readFile } from 'node:fs/promises'
import { chunkMarkdown } from './chunk.js'
import { embedDocument } from './llm.js'
import { saveChunks } from './store.js'

const files = (await readdir('knowledge')).filter((name) => name.endsWith('.md'))
const rows = []

for (const file of files) {
  const chunks = chunkMarkdown(await readFile(`knowledge/${file}`, 'utf8'), file)
  // One request per chunk: gemini-embedding-2 merges a list of texts into ONE vector.
  for (const chunk of chunks) {
    rows.push({ ...chunk, vector: await embedDocument(chunk) })
  }
  console.log(`${file}: ${chunks.length} chunks`)
}

await saveChunks(rows)
console.log(`Saved ${rows.length} chunks, ${rows[0].vector.length} numbers per vector.`)
```

### Step 5.3: Build the index

A script is a short name for a longer command. In `package.json`, replace the sample `test` script with `ingest`:

```json
"scripts": {
  "ingest": "node --env-file=.env src/ingest.js"
},
```

Run it:

```bash
npm run ingest
```

> **Verify:** The last line says `Saved 23 chunks`, and there is a new `data` folder. A `No existing dataset` warning on the first run is normal.

### Step 5.4: Create `src/search.js`

```js
import { embedQuery } from './llm.js'
import { searchChunks } from './store.js'

const question = process.argv.slice(2).join(' ')
const results = await searchChunks(await embedQuery(question))

for (const { distance, title, source } of results) {
  console.log(`${distance.toFixed(3)}  ${title}  (${source})`)
}
```

### Step 5.5: Search

Add the `search` script. Mind the comma after the `ingest` line:

```json
"scripts": {
  "ingest": "node --env-file=.env src/ingest.js",
  "search": "node --env-file=.env src/search.js"
},
```

Run it with a question:

```bash
npm run search "Can I bring a friend?"
```

> **Verify:** `Opening Hours and Access - Guests` is at or near the top, although the document never uses the word "friend". A smaller number means a closer match.

### Step 5.6: Ask something off-topic

```bash
npm run search "What is the capital of France?"
```

You still get four results. Vector search always returns the closest chunks, even when none is relevant. Module 2 deals with this.

---

## Task 6: Version Control with Git

### Step 6.1: Create the repository

```bash
git init -b main
git add .
git status
```

> **Verify:** `.env`, `data` and `node_modules` are **not** in the list. If `.env` is, fix `.gitignore` and run `git rm --cached .env` before you continue.

### Step 6.2: Commit

```bash
git commit -m "Complete Module 1: vector search over the knowledge base"
```

### Step 6.3: Push to GitHub

Create an empty repository named `knowledge-search` on GitHub, then:

```bash
git remote add origin https://github.com/YOUR-USERNAME/knowledge-search.git
git push -u origin main
```

From Module 2 on, you work on feature branches.

---

## Done

Your documents can be searched by meaning. In Module 2, a language model turns the results into an answer.
