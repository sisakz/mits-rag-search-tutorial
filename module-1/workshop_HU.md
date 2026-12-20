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

### 1.2. lépés: Másold be a tudásbázist a projektedbe

Az alkalmazás hat mintadokumentum alapján válaszol. Ezeket a kurzus [`module-1/assets/knowledge`](./assets/knowledge) mappájában találod.

1. Töltsd le a [kurzus repositoryját](https://github.com/sisakz/mits-rag-search-tutorial): kattints a **Code**, majd a **Download ZIP** gombra, és csomagold ki a fájlt. Ha már megvan a gépeden, ezt hagyd ki.
2. Másold át a teljes `knowledge` mappát a `module-1/assets` mappából a `knowledge-search` mappádba, az `src` mellé.

Ellenőrizd az eredményt a projektmappádból:

```bash
ls knowledge
```

> **Ellenőrzés:** Hat `.md` fájlt látsz, például ezt: `membership.md`.

Nyiss meg közülük egyet-kettőt: mindegyikben egy `#` cím és több `##` szakasz van.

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

Hozd létre a `.gitignore` fájlt. A Git mindent kihagy, ami ebben szerepel:

```text
node_modules/
data/
.env
```

A `.env` fájlban lesz a titkos kulcsod, ezért soha nem kerülhet be a Gitbe. A másik két mappa bármikor újra létrehozható.

### 2.2. lépés: A `.env.example` létrehozása

Ez a fájl az alkalmazás beállításait sorolja fel, valódi kulcs nélkül. A `#` jellel kezdődő sorok ki vannak kapcsolva.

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

- `LLM_BASE_URL`: a modellszolgáltató címe
- `LLM_API_KEY`: a személyes kulcsod ehhez a szolgáltatóhoz
- `CHAT_MODEL`: a válaszokat író modell, a 2. modultól használod
- `EMBED_MODEL`: a szöveget vektorrá alakító modell
- `REASONING_EFFORT`: a `none` érték hatására a helyi modell hosszas gondolkodás nélkül válaszol

A modellek neve csak itt szerepel, így később a kód módosítása nélkül cserélheted őket.

### 2.3. lépés: A `.env` létrehozása

```bash
cp .env.example .env
```

A `.env` a saját példányod a valódi kulccsal. Ez a gépeden marad.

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

Ez a függvény egy Markdown-fájl szövegét kapja meg, és a `##` címsoroknál feldarabolja. Szövegrészek listáját adja vissza, mindegyikben három mezővel:

- `source`: a fájl neve, hogy a válasz meg tudja mutatni, honnan származik
- `title`: a dokumentum címe és a szakasz címe együtt
- `text`: a szakasz szövege

```js
// Splits one Markdown document into chunks: one chunk per "## " section.
export function chunkMarkdown(markdown, source) {
  // Cut the text at every line that starts with "## " (after unifying Windows line endings).
  // The first piece is the part above the first section, the others are the sections.
  const [intro, ...sections] = markdown.replaceAll('\r\n', '\n').split(/^## /m)

  // The document title is the "# " line. If there is none, use the file name.
  const title = intro.match(/^# (.+)$/m)?.[1].trim() ?? source

  return sections.map((section) => {
    // The first line of a section is its heading, the rest is its text.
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

A `node -e` fájl nélkül futtat egy sor kódot. Itt egy apró, két szakaszból álló dokumentummal hívja meg a függvényedet:

```bash
node -e "import('./src/chunk.js').then(m => console.log(m.chunkMarkdown('# Tools\n\n## Loans\n\nFive days.\n\n## Damage\n\nTell us.', 'tools.md')))"
```

> **Ellenőrzés:** Két objektumból álló listát látsz, szakaszonként egyet. A címük `Tools - Loans` és `Tools - Damage`, és mindegyikben csak a saját szövege szerepel.

---

## 4. feladat: Szövegből vektor

### 4.1. lépés: Az `src/llm.js` létrehozása

Az embeddingmodell vektorrá alakítja a szöveget: ez egy hosszú számsor, amely a szöveg jelentését írja le. Csak ez a fájl kommunikál a modellszolgáltatóval. Két függvényt ad:

- `embedDocument`: egy szövegrészből készít vektort
- `embedQuery`: egy kérdésből készít vektort

```js
import OpenAI from 'openai'

// The settings from your .env file.
const { LLM_BASE_URL, LLM_API_KEY, EMBED_MODEL, EMBED_BASE_URL, EMBED_API_KEY } = process.env

// Creates a client: the object that sends requests to one provider.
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

// The prefix tells the model whether the text is a document or a question.
export const embedDocument = ({ title, text }) => embed(`title: ${title} | text: ${text}`)
export const embedQuery = (question) => embed(`task: search result | query: ${question}`)
```

Az előtagok (`title: ... | text: ...` és `task: search result | query: ...`) azt a formátumot követik, amelyet a `gemini-embedding-2` és az `embeddinggemma` is vár. Ha más embeddingmodellt használsz, nézd meg a dokumentációját.

### 4.2. lépés: Próbáld ki

```bash
node --env-file=.env -e "import('./src/llm.js').then(async m => console.log((await m.embedQuery('When are you open?')).slice(0, 5)))"
```

Az `--env-file=.env` betölti a beállításaidat a `.env` fájlból, így ehhez nem kell külön csomag.

> **Ellenőrzés:** Öt számot látsz: ez az első vektorod eleje. A számaid ilyesmik: `0.0149` vagy `-0.0007`.

A parancs csak az első öt számot írja ki. A teljes vektor ennél jóval hosszabb: a `gemini-embedding-2` modellnél 3072, az `embeddinggemma` modellnél 768 számból áll. Egyetlen számnak nincs kiolvasható jelentése. A teljes vektor iránya számít: a hasonló jelentésű szövegek vektora hasonló irányba mutat. Az 5. feladatban a keresés pontosan ezt hasonlítja össze.

| Probléma | Megoldás |
| --- | --- |
| `401`, vagy `400` „API key” szöveggel | Ellenőrizd a kulcsot a `.env` fájlban. Vegyes használatnál mindkét kulcsot nézd meg. Egy új kulcs aktiválása akár egy percig is tarthat. |
| `404` egy modell nevével | A modellt átnevezték, vagy nincs letöltve. Nézd meg a szolgáltató modell-listáját, vagy futtasd az `ollama list` parancsot. |
| `429` | Elérted az ingyenes szint egyik korlátját. Várj egy percet, és próbáld újra. |
| `Connection error` | A lehetőség: ellenőrizd az internetkapcsolatot. B lehetőség: ellenőrizd, hogy fut-e az Ollama. |

---

## 5. feladat: Az index felépítése és a keresés

Az index az a tábla, amely az összes szövegrészt és a vektorukat tárolja. Minden keresés ezt használja. Egyszer építed fel, majd újra, ha változnak a dokumentumaid. Három kis fájl kell hozzá: egy az adatbázishoz, egy az index felépítéséhez és egy a kereséshez.

### 5.1. lépés: Az `src/store.js` létrehozása

Ez a fájl kezeli a vektoradatbázist. A `saveChunks` elmenti a szövegrészeket, a `searchChunks` pedig megkeresi az adott vektorhoz legközelebbi négyet.

```js
import { connect } from '@lancedb/lancedb'

// Vectors from different embedding models cannot be compared,
// so every model gets its own table, for example "chunks_gemini_embedding_2".
const TABLE = `chunks_${process.env.EMBED_MODEL.replace(/[^a-zA-Z0-9]/g, '_')}`

// Opens the database in the "data" folder. The folder is created if needed.
const db = await connect('data')

// Saves all chunks. "overwrite" replaces the table from the previous run.
export async function saveChunks(rows) {
  await db.createTable(TABLE, rows, { mode: 'overwrite' })
}

// Returns the chunks whose vectors are closest to the given vector.
export async function searchChunks(vector, limit = 4) {
  // listTables() gives the names one by one, Array.fromAsync collects them in an array.
  const tables = await Array.fromAsync(db.listTables())
  if (!tables.includes(TABLE)) {
    throw new Error('No index for this embedding model yet. Run "npm run ingest" first.')
  }
  const table = await db.openTable(TABLE)
  // "cosine" compares the direction of two vectors: 0 means the same direction.
  const rows = await table.vectorSearch(vector).distanceType('cosine').limit(limit).toArray()
  // Keep only the fields we need, without the long vector.
  return rows.map(({ source, title, text, _distance }) => ({
    source,
    title,
    text,
    distance: _distance,
  }))
}
```

### 5.2. lépés: Az `src/ingest.js` létrehozása

Ez a program építi fel az indexet. Az eddig elkészült részeket kapcsolja össze:

1. Beolvassa a `knowledge` mappa minden `.md` fájlját.
2. Szövegrészekre bontja őket.
3. Minden szövegrészből vektort készít.
4. Mindent elment az adatbázisba.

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
    // One row = source, title, text and the vector.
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

Ez a program vektorrá alakítja a kérdésedet, megkeresi a legközelebbi szövegrészeket, és kiírja őket a távolságukkal együtt.

```js
import { embedQuery } from './llm.js'
import { searchChunks } from './store.js'

// Everything after the command is the question.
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
