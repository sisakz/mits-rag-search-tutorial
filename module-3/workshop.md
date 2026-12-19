# Module 3 Workshop: Build the Search Page

## Goal

Ask questions in the browser and open the sources behind each answer.

> **Start from:** your Module 2 project, or `module-2/solution/`.

---

## Task 1: Create the Page

### Step 1.1: Create `public/index.html`

The page has three parts: a form for the question, a place for the answer, and a list of sources. The list stays hidden until there is something to show.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Harbor Lane Makerspace: Ask us</title>
    <link rel="stylesheet" href="style.css" />
    <script type="module" src="app.js"></script>
  </head>
  <body>
    <main>
      <h1>Ask Harbor Lane Makerspace</h1>

      <form id="ask-form">
        <label for="question">Your question</label>
        <div class="row">
          <input id="question" type="search" maxlength="500" required autofocus
            placeholder="Can I cut PVC with the laser?" />
          <button>Ask</button>
        </div>
      </form>

      <p id="answer" role="status"></p>

      <section id="sources" hidden>
        <h2>Sources</h2>
        <div id="source-list"></div>
      </section>
    </main>
  </body>
</html>
```

`role="status"` lets screen readers announce the answer when it arrives.

### Step 1.2: Create `public/style.css`

This file only sets the look of the page. Copy it now, and change it later as you like.

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #f4f6f8;
  color: #1c2733;
  font: 1.0625rem/1.6 system-ui, sans-serif;
}

main {
  max-width: 44rem;
  margin: 0 auto;
  padding: 3rem 1.25rem;
}

h1 {
  margin: 0 0 1.5rem;
  line-height: 1.2;
}

h2 {
  font-size: 1.125rem;
}

label {
  display: block;
  margin-bottom: 0.375rem;
  font-weight: 600;
}

.row {
  display: flex;
  gap: 0.5rem;
}

input {
  flex: 1;
  min-width: 0;
  padding: 0.75rem;
  border: 1px solid #8494a5;
  border-radius: 0.5rem;
  font: inherit;
}

button {
  padding: 0.75rem 1.5rem;
  border: 0;
  border-radius: 0.5rem;
  background: #0b5c74;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
  cursor: wait;
}

:focus-visible {
  outline: 3px solid #f0a202;
  outline-offset: 2px;
}

#answer {
  margin: 2rem 0;
  font-size: 1.25rem;
  white-space: pre-line;
}

details {
  margin-bottom: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  background: #fff;
}

summary {
  cursor: pointer;
}
```

> **Verify:** Open `public/index.html` in your browser. You see a title, a search field and a button. The button does nothing useful yet.

---

## Task 2: Serve the Page

### Step 2.1: Install Express

`express` is a small web server package. It sends your page to the browser and receives the questions.

```bash
npm install express
```

### Step 2.2: Create `src/server.js`

The page must not call the model directly, because every visitor could then read your API key. The server stands between them and keeps the key. In this first version, it only sends the files of your page to the browser.

```js
import express from 'express'

const app = express()
// Sends the files of the "public" folder to the browser.
app.use(express.static('public'))

// 127.0.0.1: only this computer can open the page.
app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error
  console.log('Open http://localhost:3000')
})
```

### Step 2.3: Add the `start` script

In `package.json`, add `start` to `scripts`:

```json
"scripts": {
  "ingest": "node --env-file=.env src/ingest.js",
  "search": "node --env-file=.env src/search.js",
  "ask": "node --env-file=.env src/ask.js",
  "check": "node --env-file=.env src/check.js",
  "start": "node --env-file=.env src/server.js"
},
```

### Step 2.4: Start the server

```bash
npm start
```

> **Verify:** `http://localhost:3000` shows your page. Stop the server with `Ctrl+C`.

---

## Task 3: Add the API Endpoint

### Step 3.1: Replace `src/server.js`

An API endpoint is an address that a program calls, not a person. The page will send the question to `/api/ask` and get the answer and its sources back as JSON.

```js
import express from 'express'
import { ask } from './rag.js'

const app = express()
// Sends the files of the "public" folder to the browser.
app.use(express.static('public'))
// Turns incoming JSON into an object: req.body.
app.use(express.json())

// The page sends its question here.
app.post('/api/ask', async (req, res) => {
  const question = String(req.body?.question ?? '').trim()
  if (!question || question.length > 500) {
    return res.status(400).json({ error: 'Please enter a question of at most 500 characters.' })
  }
  try {
    res.json(await ask(question))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Something went wrong. Check the server log.' })
  }
})

// 127.0.0.1: only this computer can open the page.
app.listen(3000, '127.0.0.1', (error) => {
  if (error) throw error
  console.log('Open http://localhost:3000')
})
```

All the work happens in `ask()` from Module 2. The server only checks the input and handles errors.

### Step 3.2: Test the endpoint

Run `npm start`, open `http://localhost:3000`, and paste this into the browser console (`F12`):

```js
await (await fetch('/api/ask', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ question: 'When is the Repair Cafe?' }),
})).json()
```

> **Verify:** You get an object with an `answer` and a `sources` list.

---

## Task 4: Connect the Page

### Step 4.1: Create `public/app.js`

This code runs in the browser. When you click **Ask**, it does four things:

1. Shows that the search is running.
2. Sends the question to `/api/ask`.
3. Shows the answer, or an error message.
4. Lists the sources, which you can open one by one.

```js
const form = document.querySelector('#ask-form')
const button = form.querySelector('button')
const answer = document.querySelector('#answer')
const sources = document.querySelector('#sources')
const sourceList = document.querySelector('#source-list')

form.addEventListener('submit', async (event) => {
  // Stay on the page: by default, the browser would reload it.
  event.preventDefault()
  button.disabled = true
  sources.hidden = true
  answer.textContent = 'Searching the knowledge base...'

  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: form.question.value }),
    })
    const result = await response.json()
    // The server sends either an answer or an error.
    answer.textContent = result.answer ?? result.error
    showSources(result.sources ?? [])
  } catch {
    answer.textContent = 'The server is not responding. Is "npm start" still running?'
  } finally {
    button.disabled = false
  }
})

// Creates one block per source. A click on its title opens the passage.
function showSources(list) {
  sourceList.replaceChildren(
    ...list.map(({ number, title, text, source }) => {
      const details = document.createElement('details')
      const summary = document.createElement('summary')
      const passage = document.createElement('p')
      // textContent, never innerHTML: model output and documents are not trusted HTML.
      summary.textContent = `[${number}] ${title} (${source})`
      passage.textContent = text
      details.append(summary, passage)
      return details
    }),
  )
  sources.hidden = list.length === 0
}
```

### Step 4.2: Try it

Reload the page and ask:

1. `Can I cut PVC with the laser?`
2. `I broke a borrowed drill. What will it cost me?`
3. `Who won the last football World Cup?`

> **Verify:** Questions 1 and 2 get a cited answer, and you can open each source. Question 3 gets "I could not find this in the knowledge base."

### Step 4.3: Test the error state

Stop the server with `Ctrl+C` and ask again.

> **Verify:** The page tells you that the server is not responding. Start it again.

---

## Task 5: Use Your Own Documents

### Step 5.1: Replace the files

Put your own `.md` files into `knowledge/` and remove the samples. Each file needs a `#` title and `##` sections. Text outside a `##` section is not indexed. Keep each section to one topic and a few paragraphs.

> **Important:** With Gemini, the text of your documents is sent to Google. Use option B for anything confidential.

### Step 5.2: Update the names

- `src/rag.js`: the first line of `SYSTEM_PROMPT`
- `public/index.html`: `<title>`, `<h1>` and the placeholder
- `src/check.js`: your own questions, including two that your documents cannot answer

### Step 5.3: Rebuild and test

```bash
npm run ingest
npm run check
npm start
```

> **Verify:** The page answers questions about your own topic, and refuses the rest.

---

## Task 6: Version Control with Git

> **Note:** If your own documents are private, do not commit them to a public repository.

```bash
git checkout -b feat/module-3-workshop
git add .
git commit -m "Complete Module 3: search page with sources"
git checkout main
git merge feat/module-3-workshop
git push origin main
```

---

## Done

You built a complete RAG prototype. Ideas for the next step:

- **Swap the model**: change `.env` and compare the `npm run check` results. Run `npm run ingest` first if you changed `EMBED_MODEL`. A new `CHAT_MODEL` alone does not need it.
- **Find more**: raise the `limit` in `store.js` if answers miss details.
- **Import other formats**: convert PDF or Word files to Markdown first.
- **Go online**: add a login and a request limit, and read your provider's terms. With Gemini, offering the app to others in the EEA, Switzerland or the UK requires the paid tier.
