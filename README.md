# Edzésterv

32 hetes edzés-, étrend- és haladáskövető PWA iPhone-ra. Minden adat a telefonon marad (IndexedDB).

- `npm install`, majd `npm run dev` (fejlesztés), `npm test` (logikai tesztek), `npm run build` (kész app a `dist` mappában)
- A terv adatai: `scripts/terv.md` → `python3 scripts/gen.py` → `src/plan.ts`

## Közzététel
A `dist` mappa teljes tartalmát tedd ki egy HTTPS-címre; almappából is működik. HTTP-n az offline mód nem működik.

## Telepítés iPhone-ra
Nyisd meg a címet Safariban → Megosztás → Főképernyőhöz adás. Az adatok a címhez kötődnek: címváltás előtt készíts biztonsági mentést.
