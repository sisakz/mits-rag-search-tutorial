# 2. modul: Válasz csak a saját forrásokból

## Áttekintés

A keresés szövegrészeket ad vissza. Most egy nyelvi modell ezekből rövid, forráshivatkozásos választ ír, vagy jelzi, hogy a tudásbázisban nincs válasz.

## Mi az a grounding?

A nyelvi modell akkor is gördülékeny szöveget ír, ha nem ismeri a tényeket. A **grounding** (forráshoz kötés) azt jelenti, hogy minden tényt egy általad megadott forráshoz kötünk. Három réteget használsz:

1. **Szövegrészek**: a modell a kérdéssel együtt megkapja a keresési találatokat.
2. **Szabályok**: a prompt csak a szövegrészekből származó tényeket enged meg, és hivatkozást kér, például `[1]`.
3. **Ellenőrzés kódból**: érvényes hivatkozás nélküli válasz soha nem jelenik meg.

> **Ismerd a korlátját:** ezek a rétegek jelentősen csökkentik a kitalált tények számát, de nem zárják ki őket. A modell félreérthet egy szövegrészt, és közben hivatkozhat rá. Ezért mutatja az alkalmazás mindig a forrásokat is.

## Mit fogsz megtanulni

- Promptot összeállítani a keresési találatokból
- Egyértelmű szabályokat írni a modellnek
- A szabályokat kódból betartatni
- Megválaszolható és megválaszolhatatlan kérdésekkel tesztelni

## Miért fontos ez?

Egy magabiztosan közölt rossz ár rosszabb, mint ha nincs válasz. Az elutasítás is funkció.

## Kapcsolat a PRD-vel

Megvalósított részek: **6.3 Grounded answer** és **6.5 Quality check**.

## Előfeltételek

- Kész 1. modul: az `npm run search` működik

## Időbecslés

⏱️ **45 perc**

## A modul felépítése

1. **1. feladat**: A chatmodell meghívása
2. **2. feladat**: A prompt összeállítása
3. **3. feladat**: A hivatkozások ellenőrzése kódból
4. **4. feladat**: A rendszer tesztelése
5. **5. feladat**: Verziókezelés Gittel

## Várt eredmény

```text
> npm run ask "How much is the Student plan?"

The Student plan costs 11 euros per month [1].

[1] Membership - Plans and prices  (membership.md)
```

A pontos megfogalmazás futásonként eltérhet.
