# 1. modul workshop: Tedd kereshetővé a dokumentumaidat

## Cél

Keress jelentés alapján hat Markdown-dokumentumban a terminálból.

---

## 1. feladat: A projekt létrehozása

### 1.1. lépés: A mappák létrehozása

```bash
mkdir knowledge-search
cd knowledge-search
mkdir src
```

### 1.2. lépés: A tudásbázis hozzáadása

Másold a modul [`assets/knowledge`](./assets/knowledge) mappáját a projektedbe. Nyiss meg egy-két fájlt: mindegyikben egy `#` cím és több `##` szakasz van.

### 1.3. lépés: A `package.json` létrehozása

```bash
npm init -y
```

A `package.json` írja le a projektedet: a nevét, a parancsait és a szükséges csomagokat. A `-y` elfogadja az alapértelmezett válaszokat.

Nyisd meg a fájlt, és írd át a `type` értékét erre: `module`.

```json
"type": "module"
```

Így a Node.js érti az `import` és `export` utasításokat, amelyeket a kurzus minden fájlja használ. Az alapértelmezett `commonjs` a régebbi, `require()` alapú megoldás.

> **Ellenőrzés:** Az `npm pkg get type` eredménye `"module"`. Ha a te npm-verziód nem hozott létre `type` sort, az `npm pkg set type=module` paranccsal adhatod hozzá.

### 1.4. lépés: A csomagok telepítése

Két csomagra van szükséged:

- Az `openai` küldi el a szövegeidet és a kérdéseidet a modelleknek. A Gemini és az Ollama is elfogadja az OpenAI kérésformátumát, ezért mindkettőhöz elég ez az egy csomag.
- A `@lancedb/lancedb` a vektoradatbázis. Tárolja a vektorokat, és megkeresi a legközelebbieket. Az adatai egy mappában vannak, így nem kell hozzá szervert futtatni.

```bash
npm install openai @lancedb/lancedb
```

Az npm letölti őket a `node_modules` mappába, és felveszi őket a `package.json` fájl `dependencies` részébe.

> **Ellenőrzés:** Az `npm ls` mindkét csomagot kilistázza. A telepítőszkriptekre (install scripts) vonatkozó figyelmeztetésekkel nem kell foglalkoznod.

---

## 2. feladat: Modellválasztás

### 2.1. lépés: Először védd meg a kulcsodat

Hozd létre a `.gitignore` fájlt:

```text
node_modules/
data/
.env
```

### 2.2. lépés: A `.env.example` létrehozása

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

### 2.3. lépés: A `.env` létrehozása

```bash
cp .env.example .env
```

Innen kövesd a két lehetőség **egyikét**.

### A lehetőség: Google Gemini

1. Nyisd meg a [Google AI Studiót](https://aistudio.google.com/apikey), és jelentkezz be.
2. Kattints a **Create API key** gombra, és másold ki a kulcsot.
3. Illeszd be a `.env` fájlba az `LLM_API_KEY` értékeként.

> **Mielőtt elkezded:**
>
> - A Gemini API használatához legalább 18 évesnek kell lenned.
> - Az ingyenes szinten korlátozott a kérések száma. Az aktuális korlátaidat az AI Studio mutatja.
> - Az ingyenes szinten ne küldj bizalmas vagy személyes adatot.
> - Ha bekapcsolod a számlázást, a kurzus költsége várhatóan jóval egy dollár alatt marad. Azért állíts be költségfigyelmeztetést.
> - Az ingyenes szint megfelel arra, hogy a saját gépeden kipróbáld az alkalmazást. Ha az EGT-ben, Svájcban vagy az Egyesült Királyságban másoknak is elérhetővé teszed, ahhoz fizetős szint kell. Lásd a [Gemini API feltételeit](https://ai.google.dev/gemini-api/terms).

### B lehetőség: Ollama

1. Telepítsd az [Ollamát](https://ollama.com/download), és indítsd el.
2. Töltsd le a két modellt:

   ```bash
   ollama pull embeddinggemma
   ollama pull gemma4:e4b-it-qat
   ```

3. A `.env` fájlban tegyél `#` jelet az A lehetőség négy sora elé, és vedd ki a B lehetőség öt sora elől.

> **Megjegyzés:** Ajánlott a 16 GB memória. Videokártya nélkül a válaszok lassúak lehetnek.

### Opcionális: vegyes használat

Első alkalommal ezt hagyd ki. A válaszok és az embeddingek két különböző szolgáltatótól is jöhetnek. Ez akkor hasznos, ha a kedvenc chatszolgáltatódnak nincs embeddingmodellje, mint például az Anthropicnak.

Példa: a választ a Claude írja, az embeddinget a Gemini készíti. A `.env` fájlban csak ezek a sorok aktívak:

```text
LLM_BASE_URL=https://api.anthropic.com/v1/
LLM_API_KEY=paste-your-anthropic-key-here
CHAT_MODEL=claude-haiku-5-5

EMBED_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
EMBED_API_KEY=paste-your-gemini-key-here
EMBED_MODEL=gemini-embedding-2
```

- Bármely szolgáltató ugyanígy működik, amelynek van OpenAI-kompatibilis végpontja.
- A Claude API-nak nincs ingyenes szintje. A legkisebb vásárolható kredit 5 dollár.
- Mindkét szolgáltató látja az adataidat: az egyik az összes dokumentumot és kérdést, a másik a kérdéseket és a megtalált szövegrészeket.

> **Ellenőrzés:** A `.env` fájlban pontosan egy aktív `LLM_BASE_URL` sor van.

---

## 3. feladat: A dokumentumok szövegrészekre bontása

Egy teljes dokumentum sok témáról szól. Egy szakasz csak egyről, ezért könnyebb egy kérdéshez párosítani.

### 3.1. lépés: Az `src/chunk.js` létrehozása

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

A dokumentum címe minden szövegrésznél megmarad. Enélkül a „Booking” (foglalás) című szakaszból nem derülne ki, mit lehet lefoglalni.

### 3.2. lépés: Próbáld ki

```bash
node -e "import('./src/chunk.js').then(m => console.log(m.chunkMarkdown('# Tools\n\n## Loans\n\nFive days.', 'tools.md')))"
```

> **Ellenőrzés:** Egy objektumot látsz, a címe `Tools - Loans`, a szövege `Five days.`

---

## 4. feladat: Szövegből vektor

### 4.1. lépés: Az `src/llm.js` létrehozása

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

Az előtagok (`title: ... | text: ...` és `task: search result | query: ...`) azt a formátumot követik, amelyet a `gemini-embedding-2` és az `embeddinggemma` is vár. Ha más embeddingmodellt használsz, nézd meg a dokumentációját.

### 4.2. lépés: Próbáld ki

```bash
node --env-file=.env -e "import('./src/llm.js').then(async m => console.log((await m.embedQuery('When are you open?')).slice(0, 5)))"
```

Az `--env-file=.env` betölti a beállításaidat a `.env` fájlból, így ehhez nem kell külön csomag.

> **Ellenőrzés:** Öt számot látsz: ez az első vektorod eleje.

| Probléma | Megoldás |
| --- | --- |
| `401`, vagy `400` „API key” szöveggel | Ellenőrizd a kulcsot a `.env` fájlban. Vegyes használatnál mindkét kulcsot nézd meg. Egy új kulcs aktiválása akár egy percig is tarthat. |
| `404` egy modell nevével | A modellt átnevezték, vagy nincs letöltve. Nézd meg a szolgáltató modell-listáját, vagy futtasd az `ollama list` parancsot. |
| `429` | Elérted az ingyenes szint egyik korlátját. Várj egy percet, és próbáld újra. |
| `Connection error` | A lehetőség: ellenőrizd az internetkapcsolatot. B lehetőség: ellenőrizd, hogy fut-e az Ollama. |

---

## 5. feladat: Az index felépítése és a keresés

### 5.1. lépés: Az `src/store.js` létrehozása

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

### 5.2. lépés: Az `src/ingest.js` létrehozása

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

### 5.3. lépés: Az index felépítése

A script egy hosszabb parancs rövid neve. A `package.json` fájlban cseréld le a minta `test` scriptet erre: `ingest`.

```json
"scripts": {
  "ingest": "node --env-file=.env src/ingest.js"
},
```

Futtasd:

```bash
npm run ingest
```

> **Ellenőrzés:** Az utolsó sor eleje `Saved 23 chunks`, és megjelent egy új `data` mappa. Az első futáskor a `No existing dataset` figyelmeztetés normális.

### 5.4. lépés: Az `src/search.js` létrehozása

```js
import { embedQuery } from './llm.js'
import { searchChunks } from './store.js'

const question = process.argv.slice(2).join(' ')
const results = await searchChunks(await embedQuery(question))

for (const { distance, title, source } of results) {
  console.log(`${distance.toFixed(3)}  ${title}  (${source})`)
}
```

### 5.5. lépés: Keress

Add hozzá a `search` scriptet. Figyelj a vesszőre az `ingest` sor végén:

```json
"scripts": {
  "ingest": "node --env-file=.env src/ingest.js",
  "search": "node --env-file=.env src/search.js"
},
```

Futtasd egy kérdéssel:

```bash
npm run search "Can I bring a friend?"
```

> **Ellenőrzés:** Az `Opening Hours and Access - Guests` a lista elején vagy annak közelében áll, pedig a dokumentumban nem szerepel a „friend” (barát) szó. A kisebb szám közelebbi találatot jelent.

### 5.6. lépés: Kérdezz valami témán kívülit

```bash
npm run search "What is the capital of France?"
```

Most is négy találatot kapsz. A vektoros keresés mindig a legközelebbi szövegrészeket adja vissza, akkor is, ha egyik sem kapcsolódik a kérdéshez. Ezzel a 2. modul foglalkozik.

---

## 6. feladat: Verziókezelés Gittel

### 6.1. lépés: A repository létrehozása

```bash
git init -b main
git add .
git status
```

> **Ellenőrzés:** A `.env`, a `data` és a `node_modules` **nem** szerepel a listában. Ha a `.env` mégis ott van, javítsd a `.gitignore` fájlt, és futtasd a `git rm --cached .env` parancsot, mielőtt továbblépsz.

### 6.2. lépés: Commit

```bash
git commit -m "1. modul befejezve: vektoros keresés a tudásbázisban"
```

### 6.3. lépés: Feltöltés GitHubra

Hozz létre a GitHubon egy üres repositoryt `knowledge-search` néven, majd:

```bash
git remote add origin https://github.com/YOUR-USERNAME/knowledge-search.git
git push -u origin main
```

A 2. modultól feature brancheken dolgozol.

---

## Kész

A dokumentumaid jelentés alapján kereshetők. A 2. modulban egy nyelvi modell választ készít a találatokból.
