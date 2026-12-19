# MITS RAG-kereső minikurzus

![MITS RAG-kereső minikurzus](./assets/images/course-cover-image.webp)

> A te dokumentumaidból forráshivatkozásos válaszok: készíts működő RAG-prototípust nagyjából 3 óra alatt.

**A [Marketable IT Skills (MITS)](https://github.com/marketable-it-skills) kezdeményezés keretében**

---

## 📚 Áttekintés

A Harbor Lane Makerspace közösségi műhelyben minden nap ugyanazokat a kérdéseket teszik fel, pedig hat dokumentumban minden le van írva. Olyan keresőoldalt készítesz, ahol a látogatók a saját szavaikkal kérdezhetnek, és rövid választ kapnak **kizárólag ezekből a dokumentumokból**, az eredeti szövegrészekkel együtt. Ha a dokumentumokban nincs válasz, a rendszer ezt jelzi.

A végén a mintadokumentumokat a sajátjaidra cseréled.

### Kinek szól a kurzus

- 18 éven felüli résztvevőknek, akik ismerik a JavaScript és a Node.js alapjait
- Bárkinek, aki AI-előképzettség és keretrendszerek nélkül, építés közben szeretné megérteni a RAG működését

## 🎯 Mit fogsz megtanulni

- ✅ Dokumentumokat szövegrészekre bontani és embeddingekké alakítani
- ✅ Jelentés alapján keresni egy vektoradatbázisban
- ✅ A nyelvi modellt a saját forrásaidra korlátozni, és a hivatkozásait kódból ellenőrizni
- ✅ Megválaszolandó és elutasítandó kérdésekkel is tesztelni
- ✅ A modellt kódmódosítás nélkül lecserélni

## 📋 Előfeltételek

- Node.js 22 vagy újabb, Git és egy kódszerkesztő
- Egy modell a két lehetőség közül. Az 1. modulban választasz, és később is válthatsz:

| | A: Google Gemini (alapértelmezett) | B: Ollama |
| --- | --- | --- |
| Hol fut | A felhőben | A saját gépeden |
| Mi kell hozzá | API-kulcs, betöltött 18. életév | Kb. 7 GB tárhely, ajánlott 16 GB memória |
| Költség | Korlátozott ingyenes szint, vagy használatalapú díj (a kurzusra jóval egy dollár alatt) | Ingyenes |
| A dokumentumaid | A Google-höz kerülnek | A gépeden maradnak |

Opcionális **vegyes használat**: az egyik szolgáltató írja a választ, a másik készíti az embeddingeket, például Claude és Gemini együtt. A beállítást az 1. modul mutatja be.

## 📖 Modulok

| Modul | Cím | Idő | Eredmény |
| --- | --- | --- | --- |
| [1](./module-1/overview_HU.md) | Tedd kereshetővé a dokumentumaidat | 60-75 perc | Jelentés szerinti keresés a terminálban |
| [2](./module-2/overview_HU.md) | Válasz csak a saját forrásokból | 45 perc | Forráshivatkozásos válasz vagy elutasítás |
| [3](./module-3/overview_HU.md) | Készítsd el a keresőoldalt | 45 perc | A kész prototípus a böngészőben |

## 🚀 Első lépések

Olvasd el az [1. modul áttekintését](./module-1/overview_HU.md), majd kövesd a [workshopot](./module-1/workshop_HU.md). Minden `solution/` mappa az adott modul végállapotát tartalmazza.

Ha előbb a végeredményt szeretnéd látni:

```bash
cd module-3/solution
npm install
cp .env.example .env
```

Írd be az API-kulcsodat a `.env` fájlba (vagy válts az Ollama soraira), majd:

```bash
npm run ingest
npm start
```

## 🛠️ Technológiák

- **[LanceDB](https://docs.lancedb.com)**: vektoradatbázis egy helyi mappában
- **[openai](https://github.com/openai/openai-node)**: kliens bármely OpenAI-kompatibilis modellszolgáltatóhoz
- **[Express 5](https://expressjs.com)**: webszerver
- **[Gemini API](https://ai.google.dev/gemini-api/docs/openai)** vagy **[Ollama](https://docs.ollama.com/api/openai-compatibility)**: modellek

## 📝 Licenc

Ez a projekt a Marketable IT Skills kezdeményezés része.

## 💬 Támogatás

Kérdés vagy probléma esetén nyiss egy issue-t ebben a repositoryban.
