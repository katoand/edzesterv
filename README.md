# Edzésterv

32 hetes edzés-, étrend- és haladáskövető PWA iPhone-ra. Minden adat a telefonon marad (IndexedDB).

- `npm install`, majd `npm run dev` (fejlesztés), `npm test` (logikai tesztek), `npm run build` (kész app a `dist` mappában)
- A férj terve: `scripts/terv.md` → `python3 scripts/gen.py` → `src/plan.ts`
- A feleség terve, a közös főzés adagjai és a közös bevásárlólista: `src/program.ts`
- Az eredeti PDF-ek csak titkosítva vannak itt (`public/doc-*.bin`). Újrakészítés: `python3 scripts/docs.py <családi kód> <férj.pdf> <feleség.pdf>`. A kódot ne tedd a tárolóba.

## Közzététel
A `dist` mappa teljes tartalmát tedd ki egy HTTPS-címre; almappából is működik. HTTP-n az offline mód nem működik.

## Telepítés iPhone-ra
Nyisd meg a címet Safariban → Megosztás → Főképernyőhöz adás. Az adatok a címhez kötődnek: címváltás előtt készíts biztonsági mentést.

## Receptek és rajzok

- `src/recipes.ts`: elkészítési javaslatok. A `{hozzávaló}` a `KITCHEN` sorára hivatkozik, ezért a mennyiség egy vagy két főre, dupla adagnál és csere után is onnan jön. Cserénél az `of` mezős lépéseket az `ALT`/`SIDES` táblázat váltja fel.
- `src/figure.tsx` rajzolja az emberalakot, `src/poses.ts` tartalmazza a pózokat (ízületi pontok), `src/guide.ts` a leírásokat és azt, melyik gyakorlatváltozathoz melyik rajz tartozik.
- Az összes rajz egy lapon: `npx vite build --ssr scripts/rajzok.tsx --outDir /tmp/rajz && node /tmp/rajz/rajzok.js ki.html`
