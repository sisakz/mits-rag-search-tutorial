# 3. modul workshop: Készítsd el a keresőoldalt

## Cél

Kérdezz a böngészőben, és nyisd meg az egyes válaszok mögötti forrásokat.

> **Kiindulópont:** a 2. modulban elkészült projekted, vagy a `module-2/solution/`.

---

## 1. feladat: Az oldal létrehozása

### 1.1. lépés: A `public/index.html` létrehozása

Az oldalnak három része van: egy űrlap a kérdésnek, egy hely a válasznak és a források listája. A lista rejtve marad, amíg nincs mit mutatni.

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

A `role="status"` révén a képernyőolvasók felolvashatják a választ, amikor megérkezik.

### 1.2. lépés: A `public/style.css` létrehozása

Ez a fájl csak az oldal megjelenését állítja be. Most másold be, később tetszés szerint átalakíthatod.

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

> **Ellenőrzés:** Nyisd meg a `public/index.html` fájlt a böngészőben. Egy címet, egy keresőmezőt és egy gombot látsz. A gomb még nem csinál semmi hasznosat.

---

## 2. feladat: Az oldal kiszolgálása

### 2.1. lépés: Az Express telepítése

Az `express` egy kis webszerver-csomag. Elküldi az oldaladat a böngészőnek, és fogadja a kérdéseket.

```bash
npm install express
```

### 2.2. lépés: Az `src/server.js` létrehozása

Az oldal nem hívhatja közvetlenül a modellt, mert így bármelyik látogató kiolvashatná az API-kulcsodat. A szerver a kettő között áll, és nála marad a kulcs. Ez az első változat még csak az oldalad fájljait küldi el a böngészőnek.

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

### 2.3. lépés: A `start` script hozzáadása

A `package.json` fájlban add hozzá a `start` sort a `scripts` részhez:

```json
"scripts": {
  "ingest": "node --env-file=.env src/ingest.js",
  "search": "node --env-file=.env src/search.js",
  "ask": "node --env-file=.env src/ask.js",
  "check": "node --env-file=.env src/check.js",
  "start": "node --env-file=.env src/server.js"
},
```

### 2.4. lépés: A szerver indítása

```bash
npm start
```

> **Ellenőrzés:** A `http://localhost:3000` címen megjelenik az oldalad. Állítsd le a szervert a `Ctrl+C` billentyűkkel.

---

## 3. feladat: Az API-végpont hozzáadása

### 3.1. lépés: Az `src/server.js` lecserélése

Az API-végpont olyan cím, amelyet nem ember, hanem program hív meg. Az oldal ide küldi majd a kérdést: `/api/ask`. A választ és a forrásait JSON formátumban kapja vissza.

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

Az érdemi munkát a 2. modulban írt `ask()` végzi. A szerver csak a bemenetet ellenőrzi és a hibákat kezeli.

### 3.2. lépés: A végpont tesztelése

Futtasd az `npm start` parancsot, nyisd meg a `http://localhost:3000` címet, és illeszd be ezt a böngésző konzoljába (`F12`):

```js
await (await fetch('/api/ask', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ question: 'When is the Repair Cafe?' }),
})).json()
```

> **Ellenőrzés:** Egy objektumot kapsz `answer` mezővel és `sources` listával.

---

## 4. feladat: Az oldal összekötése a végponttal

### 4.1. lépés: A `public/app.js` létrehozása

Ez a kód a böngészőben fut. Amikor az **Ask** gombra kattintasz, négy dolgot csinál:

1. Jelzi, hogy folyamatban van a keresés.
2. Elküldi a kérdést ide: `/api/ask`.
3. Megjeleníti a választ vagy egy hibaüzenetet.
4. Kilistázza a forrásokat, amelyeket egyenként megnyithatsz.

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

### 4.2. lépés: Próbáld ki

Töltsd újra az oldalt, és tedd fel ezeket a kérdéseket:

1. `Can I cut PVC with the laser?`
2. `I broke a borrowed drill. What will it cost me?`
3. `Who won the last football World Cup?`

> **Ellenőrzés:** Az 1. és a 2. kérdésre forráshivatkozásos választ kapsz, és minden forrás lenyitható. A 3. kérdésre ez jelenik meg: „I could not find this in the knowledge base.”

### 4.3. lépés: A hibaállapot tesztelése

Állítsd le a szervert a `Ctrl+C` billentyűkkel, és kérdezz újra.

> **Ellenőrzés:** Az oldal jelzi, hogy a szerver nem válaszol. Indítsd el újra.

---

## 5. feladat: A saját dokumentumaid használata

### 5.1. lépés: A fájlok cseréje

Tedd a saját `.md` fájljaidat a `knowledge/` mappába, és töröld a mintákat. Minden fájlban legyen egy `#` cím és `##` szakaszok. A `##` szakaszokon kívüli szöveg nem kerül az indexbe. Egy szakasz egy témáról szóljon, néhány bekezdésben.

> **Fontos:** A Gemini használatakor a dokumentumaid szövege a Google-höz kerül. Bizalmas anyaghoz a B lehetőséget használd.

### 5.2. lépés: A nevek frissítése

- `src/rag.js`: a `SYSTEM_PROMPT` első sora
- `public/index.html`: a `<title>`, a `<h1>` és a mező mintaszövege (`placeholder`)
- `src/check.js`: a saját kérdéseid, köztük két olyan, amelyre a dokumentumaidban nincs válasz

### 5.3. lépés: Újraépítés és tesztelés

```bash
npm run ingest
npm run check
npm start
```

> **Ellenőrzés:** Az oldal válaszol a saját témádról szóló kérdésekre, a többit elutasítja.

---

## 6. feladat: Verziókezelés Gittel

> **Megjegyzés:** Ha a saját dokumentumaid nem nyilvánosak, ne commitold őket nyilvános repositoryba.

```bash
git checkout -b feat/module-3-workshop
git add .
git commit -m "3. modul befejezve: keresőoldal forrásokkal"
git checkout main
git merge feat/module-3-workshop
git push origin main
```

---

## Kész

Elkészítettél egy teljes RAG-prototípust. Ötletek a folytatáshoz:

- **Cserélj modellt**: módosítsd a `.env` fájlt, és hasonlítsd össze az `npm run check` eredményeit. Ha az `EMBED_MODEL` is változott, előbb futtasd az `npm run ingest` parancsot. Ha csak a `CHAT_MODEL`, akkor nem kell.
- **Találj többet**: növeld a `limit` értékét a `store.js` fájlban, ha a válaszokból részletek hiányoznak.
- **Importálj más formátumokat**: a PDF- vagy Word-fájlokat előbb alakítsd Markdownná.
- **Tedd közzé**: adj hozzá bejelentkezést és kéréskorlátot, és olvasd el a szolgáltatód feltételeit. A Gemininél fizetős szint kell, ha az alkalmazást az EGT-ben, Svájcban vagy az Egyesült Királyságban másoknak is elérhetővé teszed.
