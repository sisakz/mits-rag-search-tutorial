# 3. modul: Készítsd el a keresőoldalt

## Áttekintés

Egyszerű oldalt teszel a RAG-rendszered elé: egy keresőmező, egy válasz és a mögötte álló szövegrészek. Ezután a mintadokumentumokat a sajátjaidra cseréled.

## Hogyan kapcsolódnak össze a részek?

```text
Browser  -- question -->  Express server  -->  vector database and model
         <-- answer, sources --
```

A böngésző soha nem beszél közvetlenül a modellel. Ha így lenne, az oldal bármelyik látogatója kiolvashatná az API-kulcsodat.

## Mit fogsz megtanulni

- A RAG-rendszert egyetlen API-végponton keresztül elérhetővé tenni
- Az API-kulcsot a szerveren tartani
- Megjeleníteni a betöltés, a hiba és a „nincs találat” állapotát
- Biztonságosan megjeleníteni a modell kimenetét

## Miért fontos ez?

A források teszik az AI válaszát ellenőrizhetővé. Az oldalon ez egyetlen kattintás.

## Kapcsolat a PRD-vel

Megvalósított részek: **6.4 Search page** és **7 Non-Functional Requirements**.

## Előfeltételek

- Kész 2. modul: az `npm run check` sikeres
- HTML-, CSS- és `fetch`-alapok

## Időbecslés

⏱️ **45 perc**

## A modul felépítése

1. **1. feladat**: Az oldal létrehozása
2. **2. feladat**: Az oldal kiszolgálása
3. **3. feladat**: Az API-végpont hozzáadása
4. **4. feladat**: Az oldal összekötése a végponttal
5. **5. feladat**: A saját dokumentumaid használata
6. **6. feladat**: Verziókezelés Gittel

## Várt eredmény

A `http://localhost:3000` címen a saját szavaiddal kérdezhetsz. A válasz számozott hivatkozásokkal jelenik meg, és minden forrás lenyitható, hogy lásd az eredeti szövegrészt.
