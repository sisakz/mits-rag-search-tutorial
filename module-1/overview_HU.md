# 1. modul: Tedd kereshetővé a dokumentumaidat

## Áttekintés

A Harbor Lane Makerspace közösségi műhelynek hat dokumentuma van az árakról, a nyitvatartásról és a gépekről. Ezeket **jelentés alapján** kereshetővé teszed, és a terminálból keresel bennük.

## Mi az a RAG?

A **Retrieval-Augmented Generation** (kereséssel kiegészített szöveggenerálás) lényege: először megkeresed a saját dokumentumaidban a kérdéshez tartozó részeket, majd ezekből egy nyelvi modell írja meg a választ.

```text
Once:           documents -> chunks -> vectors -> vector database
Each question:  question  -> vector -> closest chunks -> language model -> answer
```

Ez a modul a „closest chunks” (legközelebbi szövegrészek) lépésig tart.

- A **chunk** (szövegrész) a dokumentum egy rövid darabja, itt egy-egy szakasz.
- Az **embedding** egy számsor (vektor), amely a szöveg jelentését írja le. A hasonló jelentésű szövegek hasonló vektort kapnak.
- A **vektoradatbázis** ezeket a vektorokat tárolja, és gyorsan megtalálja a legközelebbieket.

## Mit fogsz megtanulni

- Felhős vagy helyi modell beállítása
- Dokumentumok szövegrészekre bontása
- Szöveg embeddinggé alakítása
- Vektorok tárolása és keresése a LanceDB-vel

## Miért fontos ez?

A nyelvi modell csak azt látja, amit a keresés megtalál. Ha a megfelelő szövegrész hiányzik, semmilyen prompt nem javítja meg a választ.

## Kapcsolat a PRD-vel

Megvalósított részek: **5 Tech Stack**, **6.1 Ingestion** és **6.2 Retrieval**.

## Előfeltételek

- Node.js 22 vagy újabb, kódszerkesztő és Git
- JavaScript-alapok: modulok, `async`/`await`, tömbök
- Egy modell a két lehetőség közül:

| | A: Google Gemini | B: Ollama |
| --- | --- | --- |
| Hol fut | A felhőben | A saját gépeden |
| Beállítás | API-kulcs, néhány perc | Kb. 7 GB letöltés |
| Költség | Ingyenes szint korlátozott számú kéréssel, vagy használatalapú díj | Ingyenes |
| Válaszd, ha | Gyorsan szeretnél elindulni | A dokumentumaid nem hagyhatják el a gépedet |

Nem tudsz dönteni? Válaszd az **A** lehetőséget. Később kódmódosítás nélkül válthatsz.

## Időbecslés

⏱️ **60-75 perc** (a B lehetőségnél ehhez jön a modellek letöltése)

## A modul felépítése

1. **1. feladat**: A projekt létrehozása
2. **2. feladat**: Modellválasztás
3. **3. feladat**: A dokumentumok szövegrészekre bontása
4. **4. feladat**: Szövegből vektor
5. **5. feladat**: Az index felépítése és a keresés
6. **6. feladat**: Verziókezelés Gittel

## Várt eredmény

Az `npm run search` kilistázza a kérdésedhez legközelebb álló négy szövegrészt, akkor is, ha más szavakat használsz, mint a dokumentum.
