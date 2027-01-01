# Feladat: iPhone-ra telepíthető edzés-, étrend- és haladáskövető app

Készíts egy teljes, működő, magyar nyelvű webappot (PWA), amelyet iPhone-on a Safariból a Főképernyőhöz adok, és onnan teljes képernyős appként, internet nélkül is használok. Egyetlen felhasználója van: én. Az app egy kész, 32 hetes programot vezet végig velem. A program minden adata lent, az „Adatok” részben van: ezeket szó szerint használd, ne találj ki helyettük mást, és ne hagyj ki belőlük semmit.

Az app három kérdésre adjon azonnali választ, amikor megnyitom: mit eszem ma, mit edzek ma, és jó úton haladok-e.

## Technikai keretek

- React + TypeScript + Vite, kliensoldali PWA: manifest, service worker, ikonok (`apple-touch-icon` is), `display: standalone`. Backend, bejelentkezés és külső analitika nincs.
- Minden adat csak a telefonon tárolódik (IndexedDB). Az egészségügyi adataim nem hagyhatják el az eszközt.
- Legyen JSON-export és -import biztonsági mentéshez. Ha 14 napja nem volt mentés, az app szóljon.
- A tervadatok (edzések, étkezések, szakaszok) külön, típusos adatfájlban legyenek, ne a komponensekbe írva.
- iPhone-ra tervezz, 375–430 px szélességre: a safe area (notch, alsó sáv) legyen kezelve, az érintőfelület legalább 44 px, a beviteli mezők betűmérete legalább 16 px (különben a Safari ránagyít), számoknál `inputmode="decimal"`.
- A tizedesvesszőt és a tizedespontot is fogadd el. Megjelenítés: magyar formátum (106,4 kg; 2 100 kcal), a hét hétfővel kezdődik.
- iOS-korlátok, amelyekkel számolj:
  - Szerver nélkül a PWA nem tud időzített értesítést küldeni. Ilyet ne ígérj; helyette az edzésnapok és a mérések emlékeztetőit `.ics` naptárfájlként lehessen exportálni.
  - Az iOS Safari nem támogatja a rezgés API-t. A pihenőidő végét hang és jól látható színváltás jelezze; a hangot az első érintésnél engedélyezd.
  - A háttérben az időzítők leállhatnak. A visszaszámláló a befejezés időpontjából számoljon, így visszatéréskor is pontos.
  - Edzés közben használj Wake Lockot, ahol elérhető.

## Navigáció: 5 alsó fül

### 1. Ma
- Fejléc: dátum, hányadik hét a 32-ből, az aktuális szakasz neve.
- A mai edzés (A, B vagy pihenőnap) egy „Edzés indítása” gombbal.
- A mai 4 étkezés pipálható listában. Felül a megevett és a célérték: kcal, fehérje, szénhidrát, zsír.
- Gyors rögzítés: reggeli súly, vérnyomás, lépésszám, víz (+2,5 dl gomb), alvás óra.
- Ha másnapra előre főzött ebéd van, aznap jelezd: „2 adagot készíts”.

### 2. Edzés
- Heti nézet az A/B beosztással, korábbi edzések naplója.
- Edzés mód, egyszerre egy gyakorlattal: bemelegítés → 6 gyakorlat → levezetés.
- Gyakorlatonként látszik: a héthez tartozó változat (1–4. hét vagy 5. héttől), sorozat × ismétlés, RIR-cél, pihenőidő, ízületkímélő alternatíva (egy érintéssel átváltható), és az előző edzés eredménye.
- Sorozatonként rögzíthető: ismétlés, ellenállás (kg, vagy szalag színe/erőssége), RIR. Az előző értékek előre kitöltve. A sorozat mentése elindítja a pihenőidőt (tartománynál az alsó értékkel, +15 mp gombbal).
- Minden gyakorlatnál emlékeztető: „Erőkifejtésnél kilégzés, visszaengedésnél belégzés. Ne tartsd vissza a levegőt!”
- Dupla progresszió: ha minden sorozat elérte az ismétléstartomány felső határát legalább RIR 2 mellett, a következő edzésre javasolj egy szinttel nagyobb ellenállást és a tartomány alját. Egyébként +1 ismétlést javasolj. Bukásig vitt sorozatot soha.
- Edzés közben mindig elérhető piros „Rosszul vagyok” gomb: leállítja az edzést, és megjeleníti a biztonsági szabályokat.

### 3. Étrend
- 7 napos menü naponkénti és étkezésenkénti bontásban, grammokkal és makrókkal.
- Csere: a cserelistából egy érintéssel kiválasztható a helyettesítő. A csereadagok makrói közel azonosak, ezért ilyenkor az eredeti értékek maradjanak, „kb.” jelzéssel.
- Saját étel gyors felvétele (név, kcal, F, SZ, ZS), elmenthető kedvencnek.
- Heti bevásárlólista kategóriánként, pipálható, hetente nullázható.
- A mintaétrend kb. 2 110 kcal. Ha az aktuális szakasz kerete ettől eltér, ne írd át a recepteket: mutasd a különbséget, és javasold, hogy a szénhidrátból/zsírból adjak hozzá vagy vegyek el. A 165 g fehérje mindig változatlan.

### 4. Haladás
- Súlygrafikon: napi mérések halványan, 7 napos átlag kiemelve, mellette a szakaszok szerinti tervezett vonal 112-től 95 kg-ig.
- Heti átlagsúly vasárnaponként, legalább 4 mérésből; ha ennél kevesebb van, írd ki, hogy kevés az adat.
- Derék- és mellbőség (2 hetente), vérnyomás és pulzus (reggel/este) trendje, erőszint gyakorlatonként, lépések, alvás.
- Nyomtatható, orvosnak megmutatható vérnyomásnapló a választott időszakra.
- Platóellenőrzés a lenti „Megtorpanás” szabályok szerint. Az app csak javasol, a kalóriakeretet és a lépéscélt csak jóváhagyásom után módosítja.

### 5. Több
- Beállítások: kezdőnap (csak hétfő), magasság, életkor, induló és célsúly, felszerelés, világos/sötét/rendszer téma.
- Diet break, illetve kihagyott hét esetén a program eltolása.
- Tudástár: alapszabályok, regeneráció, gyógyszer- és ételkölcsönhatások.
- Laborvizsgálatok pipálható listája dátum- és jegyzetmezővel.
- Export, import, naptárfájl, minden adat törlése (megerősítéssel).

Első indításkor rövid beállítás: kezdőnap, mai súly, derékbőség, vérnyomás, felszerelés, valamint egy képernyő arról, hogy az app nem helyettesíti az orvost, és a program megkezdése előtt egyeztessek a háziorvosommal.

## Megjelenés

Letisztult, nyugodt, natív iOS-érzetű felület, a rendszer betűtípusával, világos és sötét módban. Nagy, edzés közben karnyújtásnyiról is olvasható számok. Egyetlen kiemelőszín; a piros csak egészségügyi figyelmeztetésre. A hangnem tárgyszerű és bátorító: kihagyott nap vagy túllépett keret miatt ne legyen szidás, piros szám vagy elveszett sorozat.

## Egészségügyi szabályok

- Az app ne állítson fel diagnózist, és ne adjon gyógyszeradagolási tanácsot.
- Ha a rögzített érték legalább 180 systolés vagy 120 diasztolés: „Pihenj 5 percet, és mérd újra. Ha továbbra is ilyen magas, még ma keress orvost. Mellkasi fájdalom, légszomj, zsibbadás, gyengeség, látás- vagy beszédzavar esetén azonnal hívd a 112-t.” Aznap ne kínálj edzést.
- A „Rosszul vagyok” képernyő szövege: szédülés, mellkasi nyomás/szorítás, szokatlan légszomj vagy erős fejfájás esetén azonnal hagyd abba az edzést. Mellkasi nyomásnál, légszomjnál vagy nem múló panasznál hívd a 112-t. Legyen rajta 112-hívó gomb (`tel:112`).
- Az app ne engedjen 1 850 kcal alatti napi keretet beállítani.

---

# Adatok

## Profil
46 éves férfi, 180 cm, 112 kg → 95 kg (−17 kg), ülő munka, magas vérnyomás. Otthoni edzés, heti 3× 45–60 perc. Magyar vegyes étrend DASH-elvekkel.
BMR (Mifflin–St Jeor) = 10 × kg + 6,25 × cm − 5 × kor + 5 → 2 020 kcal. TDEE: ülő (×1,2) 2 424, enyhén aktív (×1,375) 2 778 kcal. BMI 34,6 → 29,3.

Napi alapcél: 2 100 kcal, 165 g fehérje, 214 g szénhidrát, 65 g zsír. Rost 30–35 g, só max. 5 g. Víz 3,0–3,5 l, edzésnapon +0,5 l. Alvás 7–8 óra.

## Alapszabályok
1. Nincs helyi zsírégetés: a mell- és hasi zsír nem éghető le célzott gyakorlatokkal, de a zsigeri zsír a kalóriadeficitre jellemzően az elsők között csökken.
2. Vérnyomáskímélő edzés: tilos visszatartani a levegőt. Erőkifejtésnél kilégzés, visszaengedésnél belégzés. Nincs bukásig vitt sorozat és ugrálás.
3. Felszerelés: 1–4. hét saját testsúly, gumiszalag-szett, stabil szék. 5–8. hét erősebb szalag vagy állítható kézisúlyzó-pár.

## Szakaszok
| Hét | Szakasz | Súly (kg) | kcal/nap | Lépés/nap | Fókusz |
|---|---|---|---|---|---|
| 1–10 | 1. Alapozó szakasz | 112,0 → 106,0 | 2 100 | 4 500 → 7 500 | Szokásépítés, ízületkímélő erő, vérnyomás-stabilizálás |
| 11 | 1. Diet break | ~106,0 (tartás) | ~2 600 | 7 500–8 000 | Regeneráció; több szénhidrát, változatlan 165 g fehérje |
| 12–21 | 2. Haladó fogyás | 106,0 → 100,5 | 2 000 | 8 000 | Kézisúlyzós/nehezített edzés, derékbőség-csökkenés |
| 22 | 2. Diet break | ~100,5 (tartás) | ~2 500 | 8 000–8 500 | Idegrendszeri tehermentesítés, súlytartási rutin |
| 23–32 | 3. Célegyenes | 100,5 → 95,0 | 1 950–2 000 | 8 500–9 000 | Utolsó 5,5 kg biztonságos leadása, izomtartás |
| 33-tól | Fenntartás | ~95,0 | ~2 500–2 600 | 8 000–10 000 | Kalória-visszaépítés, hosszú távú életmód |

## Edzésbeosztás
Páratlan hét: hétfő A, szerda B, péntek A. Páros hét: hétfő B, szerda A, péntek B.

| Hét | Fázis | Sorozat/gyakorlat | RIR | Kardió | Lépéscél |
|---|---|---|---|---|---|
| 1–2 | Bejáratás | 2 | 3 | heti 2× 15 perc kényelmes séta | 4 500–5 000 |
| 3–4 | Volumenépítés | 3 | 2–3 | heti 2× 20 perc élénk séta | 5 500–6 000 |
| 5–6 | Terhelésnövelés | 3 | 2 | heti 2–3× 20–25 perc tempós séta | 6 500–7 000 |
| 7–8 | Konszolidáció (3 mp kontrollált leengedés) | 3 (alapgyakorlatnál 3–4) | 2 | heti 3× 25–30 perc tempós séta/bicikli | 7 000–8 000 |

Az 1–8. héten ennek a táblának a lépéscélja az irányadó, utána a szakaszoké. Az A6 és a B6 gyakorlat minden héten 2 sorozat.

A részletes edzésterv 8 hétre szól. A 9. héttől az app a 7–8. heti beállítást folytassa dupla progresszióval, és jelezze, hogy ez már a terv meghosszabbítása.

RIR 2 = a sorozat végén marad 2 tiszta ismétlés.

**Bemelegítés (7–8 perc):** 2 perc helyben járás laza karmozgással → 10–10 vállkörzés előre/hátra és 5–5 lassú csípőkörzés → 10 mellkasnyitás hátrahúzott lapockával → 10 sekély guggolás székre érintésig → 10 falról végzett könnyű fekvőtámasz.

**Levezetés (5–6 perc):** 2 perc lassú séta és mély hasi légzés (4 mp orron be, 6 mp szájon ki) → 30–40 mp mellizom-nyújtás ajtófélfánál → 30–40 mp álló csípőhajlító-nyújtás → 30–40 mp combhajlító- és vádlinyújtás széktámasznál.

### „A” nap
| # | Gyakorlat | 1–4. hét | 5. héttől | Sorozat × ism. | Pihenő (mp) | Ízületkímélő alternatíva |
|---|---|---|---|---|---|---|
| A1 | Guggolás székre | Székről felállás–leülés kontrollálva | Goblet guggolás 1 kézisúlyzóval | 2–3 × 8–12 | 90–120 | Magasabb szék, támaszkodva |
| A2 | Emelt fekvőtámasz | Konyhapultról vagy stabil asztalról | Alacsonyabb padról / térdelve | 2–3 × 8–12 | 90 | Falról végzett fekvőtámasz |
| A3 | Evezés (hát) | Gumiszalagos evezés ülve/állva | Egykezes evezés kézisúlyzóval | 2–3 × 10–15 | 90 | Könnyebb szalag széken ülve |
| A4 | Csípőemelés | Glute bridge hanyatt fekve | Súllyal/táskával a csípőn | 2–3 × 10–15 | 60–90 | Rövidebb mozgástartomány |
| A5 | „Dead Bug” (törzs) | Hanyatt ellentétes kar–láb nyújtás | Lassabban, enyhe ellenállással | 2–3 × 8–10/oldal | 60 | Csak váltott lábérintés talajra |
| A6 | Lapockazárás | Band pull-apart mell előtt | Ugyanaz erősebb szalaggal | 2 × 12–15 | 60 | Szalag nélküli lapockazárás |

### „B” nap
| # | Gyakorlat | 1–4. hét | 5. héttől | Sorozat × ism. | Pihenő (mp) | Ízületkímélő alternatíva |
|---|---|---|---|---|---|---|
| B1 | Csípőhajlítás | Román felhúzás gumiszalaggal | Román felhúzás 2 kézisúlyzóval | 2–3 × 10–12 | 90–120 | Good morning testsúllyal |
| B2 | Fellépés | Kis lépcsőfokra/fellépőre lépés | Osztott guggolás kapaszkodva | 2–3 × 8–10/láb | 90 | Sekély statikus kitörés |
| B3 | Vállból nyomás | Gumiszalagos nyomás ülve | Kézisúlyzós nyomás ülve | 2–3 × 8–12 | 90 | Oldalemelés kis súllyal |
| B4 | Függőleges húzás | Szalagos lehúzás (ajtóhorgonnyal) | Erősebb szalag, 2 mp leengedés | 2–3 × 10–15 | 90 | Szalagos „Y–T” vállhúzás |
| B5 | „Bird-Dog” (törzs) | Négykézláb ellentétes kar–láb | 2 mp megállítás a végponton | 2–3 × 8–10/oldal | 60 | Csak kar vagy csak láb váltva |
| B6 | Vádliemelés | Lassú kétlábas vádliemelés | Kézisúlyzóval a kézben lassan | 2 × 12–15 | 60 | Széktámlába kapaszkodva |

**Ülő munka szünet:** 50–60 percenként felállás 2–3 percre, séta, 10 vállkörzés, 10 laza guggolás.

## Mintaétrend (7 nap)
A pénteki és szombati ebéd darált pulykája helyett marhahús szerepel (160 g, 5% zsír: kb. 210 kcal, 34 g F, 8 g ZS), a két étkezés értékei ehhez igazítva.
A konzerv babot, tonhalat és savanyú káposztát mindig öblítsd át hideg vízben. Fűszerezés só helyett: fokhagyma, fűszerpaprika, bors, oregánó, bazsalikom, kömény, kapor, citromlé. Rövidítés: tk. = teljes kiőrlésű. A hétfői, szerdai és pénteki ebédből 2 adag készül, a másik a következő napi ebéd.

| Nap | Étkezés | Étel és adag | kcal | F | SZ | ZS |
|---|---|---|---|---|---|---|
| Hétfő | Reggeli | Túrókrémes zabkása: 60 g zabpehely, 150 g zsírszegény túró, 150 ml 1,5% tej, 100 g bogyós gyümölcs (fahéj), 15 g sótlan mandula | 563 | 39,1 | 60,0 | 17,1 |
| Hétfő | Ebéd (2×) | Fűszeres csirkemell rizzsel: 180 g csirkemell (nyers), 80 g basmati rizs (nyers), 250 g párolt brokkoli+répa, 10 g repceolaj | 643 | 52,0 | 74,1 | 13,8 |
| Hétfő | Uzsonna | Skyr almával és dióval: 170 g natúr Skyr, 1 alma (150 g), 15 g sótlan dió | 281 | 22,2 | 28,3 | 8,5 |
| Hétfő | Vacsora | Zöldséges-sonkás omlett: 3 M-es tojás, 80 g csirkemellsonka (90%+), 80 g tk. kenyér, 200 g paradicsom/paprika/uborka, 5 g olívaolaj | 615 | 48,2 | 45,9 | 25,9 |
| Kedd | Reggeli | Magyaros szendvics: 100 g tk. kenyér, 40 g cottage cheese, 80 g csirkemellsonka, 40 g light sajt, 200 g paprika/uborka/retek | 519 | 45,8 | 54,4 | 11,5 |
| Kedd | Ebéd | Hétfőről előre elkészítve: 180 g csirkemell, 80 g basmati rizs, 250 g brokkoli+répa, 10 g olaj | 643 | 52,0 | 74,1 | 13,8 |
| Kedd | Uzsonna | Túrókrémes banán: 150 g zsírszegény túró (fahéj, citromhéj), 1 banán (110 g), 15 g sótlan tökmag | 315 | 27,0 | 32,6 | 8,9 |
| Kedd | Vacsora | Tonhalas babos saláta: 112 g átöblített natúr tonhal, 120 g átöblített vörösbab, 200 g vegyes saláta, 20 g olívaolaj+citrom, 60 g tk. kenyér | 642 | 45,8 | 55,6 | 24,8 |
| Szerda | Reggeli | Fehérjedús rántotta: 3 M-es tojás, 5 g olívaolaj, 100 g cottage cheese, 80 g tk. kenyér, 200 g paradicsom/újhagyma/paprika | 612 | 44,2 | 48,1 | 26,4 |
| Szerda | Ebéd (2×) | Zöldfűszeres karaj burgonyával: 170 g sovány sertéskaraj (nyers), 350 g burgonya, 200 g átöblített savanyú káposzta, 10 g repceolaj | 640 | 46,9 | 69,5 | 19,2 |
| Szerda | Uzsonna | Skyr zabbal és almával: 200 g natúr Skyr, 30 g zabpehely, 1 alma (150 g) | 319 | 26,4 | 46,0 | 2,7 |
| Szerda | Vacsora | Pulykamelles tortilla: 1 nagy tk. tortilla (60 g), 150 g pulykamell (nyers), 40 g natúr humusz, 150 g zöldség, 5 g olívaolaj | 541 | 45,7 | 44,5 | 18,8 |
| Csütörtök | Reggeli | Túrókrémes banános zabkása: 60 g zabpehely, 150 g túró, 150 ml 1,5% tej, 1 banán (110 g), 15 g sótlan dió | 618 | 39,3 | 75,0 | 17,1 |
| Csütörtök | Ebéd | Szerdáról előre elkészítve: 170 g sovány karaj, 350 g burgonya, 200 g savanyú káposzta, 10 g olaj | 640 | 46,9 | 69,5 | 19,2 |
| Csütörtök | Uzsonna | Sós uzsonna: 150 g cottage cheese, 50 g tk. kenyér, 150 g paprika és uborka | 291 | 25,5 | 33,0 | 5,4 |
| Csütörtök | Vacsora | Citromos hal tepsis édesburgonyával: 220 g tilápia/tőkehalfilé, 200 g édesburgonya, 200 g párolt zöldbab, 15 g olívaolaj | 565 | 49,0 | 50,0 | 18,9 |
| Péntek | Reggeli | Sajtos-sonkás reggeli főtt tojással: 100 g tk. kenyér, 80 g csirkemellsonka, 40 g light sajt, 1 főtt tojás, 200 g zöldség | 563 | 48,0 | 53,7 | 16,0 |
| Péntek | Ebéd (2×) | Bolognai tk. tészta marhahússal: 160 g sovány darált marhahús (5%), 80 g tk. tészta (nyers), 200 g natúr passata, 20 g light sajt, 5 g olívaolaj | 645 | 53,1 | 62,2 | 18,2 |
| Péntek | Uzsonna | Skyr bogyós gyümölccsel: 200 g natúr Skyr, 100 g bogyós gyümölcs, 15 g sótlan tökmag | 255 | 26,3 | 20,3 | 7,0 |
| Péntek | Vacsora | Magyaros lecsó tojással (szalonna nélkül): 300 g lecsóalap, 3 M-es tojás, 50 g csirkemellsonka, 5 g repceolaj, 80 g tk. kenyér | 612 | 44,2 | 50,6 | 25,4 |
| Szombat | Reggeli | Cukormentes zab-túró palacsinta: 50 g zabpehely, 150 g túró, 2 M-es tojás, 5 g repceolaj, tetejére 100 g bogyós gyümölcs + 50 g Skyr | 599 | 49,5 | 48,3 | 22,2 |
| Szombat | Ebéd | Péntekről előre elkészítve: 160 g sovány darált marhahús (5%), 80 g tk. tészta, 200 g passata, 20 g light sajt, 5 g olaj | 645 | 53,1 | 62,2 | 18,2 |
| Szombat | Uzsonna | Alma mandulával: 150 g natúr Skyr, 1 alma (150 g), 15 g sótlan mandula | 268 | 20,0 | 27,5 | 8,5 |
| Szombat | Vacsora | Tepsis csirke bulgurral és tzatzikivel: 160 g csirkemell, 70 g bulgur (nyers), 150 g uborka + 80 g görög joghurt (2–3%), 5 g olívaolaj | 564 | 52,3 | 58,3 | 11,2 |
| Vasárnap | Reggeli | Humuszos pirítós tükörtojással: 2 M-es tojás, 5 g olívaolaj, 100 g tk. kenyér, 40 g natúr humusz, 200 g paradicsom/retek/saláta | 604 | 30,2 | 59,0 | 26,9 |
| Vasárnap | Ebéd | Citromos-kapros lazac rizzsel: 160 g lazacfilé, 75 g basmati rizs (nyers), 250 g cukkini+spenót, 5 g olívaolaj | 703 | 42,3 | 70,3 | 26,8 |
| Vasárnap | Uzsonna | Könnyű körözött: 150 g túró + 40 g görög joghurt (paprika, kömény, lilahagyma), 50 g tk. kenyér, 100 g paprika/uborka | 311 | 31,4 | 32,9 | 5,0 |
| Vasárnap | Vacsora | Grillezett csirkemell-saláta: 200 g csirkemell, 200 g főtt burgonya, 200 g vegyes zöldség, 5 g olívaolaj, 50 g görög joghurt öntet | 514 | 57,0 | 46,0 | 10,1 |

Ellenőrző napi összegek (kcal): hétfő 2 102, kedd 2 119, szerda 2 112, csütörtök 2 114, péntek 2 075, szombat 2 076, vasárnap 2 132.

### Cserelista (soronként egymással cserélhető)
- 160 g csirkemell ↔ 160 g pulykamell ↔ 200 g tőkehal/tilápia ↔ 130 g sovány sertéskaraj ↔ 125 g natúr tonhal ↔ 160 g sovány darált marhahús (5%)
- 150 g zsírszegény túró ↔ 200 g natúr Skyr ↔ 180 g cottage cheese ↔ 30 g tejsavófehérje vízzel
- 80 g basmati rizs (nyers) ↔ 80 g bulgur/kuszkusz/tk. tészta ↔ 350 g burgonya ↔ 300 g édesburgonya ↔ 100 g tk. kenyér
- 15 g sótlan mandula ↔ 15 g sótlan dió ↔ 18 g sótlan tökmag ↔ 10 g (1 ek) olívaolaj
- 1 közepes alma (150 g) ↔ 1 kisebb körte ↔ 160 g bogyós gyümölcs ↔ 200 g narancs (grépfrút soha)

Ha a recept mennyisége eltér a listáétól, arányosan számold át.

### Heti bevásárlólista (1 fő)
- **Hús, hal, tojás:** csirkemellfilé ~750 g; pulykamellfilé ~150 g (vagy összesen 900 g csirkemell); sovány sertéskaraj ~350–400 g; sovány darált marhahús (legfeljebb 5% zsír) 320 g; tilápia/tőkehalfilé ~220–250 g; lazacfilé ~160 g; natúr tonhalkonzerv 1 db (~112 g töltőtömeg); csirkemellsonka (90%+ hús) 300 g; M-es tojás 14 db
- **Tejtermék:** zsírszegény túró (0,5–1,5%) 750 g; natúr Skyr 800–1 000 g; natúr görög joghurt (2–3%) 200 g; natúr cottage cheese 300 g; light trappista vagy mozzarella 125–150 g; 1,5% tej 1 l
- **Pékáru, gabona, konzerv:** tk. kenyér 700 g; tk. tortilla 1 csomag; zabpehely 500 g; basmati rizs 500 g; bulgur 500 g; tk. tészta 500 g; vörösbab-konzerv 1 kicsi; natúr humusz 150–200 g; natúr, sószegény passata 500 ml
- **Zöldség, gyümölcs:** burgonya 1 kg; édesburgonya ~200 g; brokkoli+répa keverék 500 g; zöldbab 200 g; cukkini+spenót ~250 g; savanyú káposzta 400–500 g; paradicsom ~600 g; TV-paprika ~600 g; kígyóuborka 2 db; saláta/rukkola 2 db; retek; hagyma; fokhagyma; alma 3 db; banán 2 db; fagyasztott bogyós gyümölcs 300 g; citrom 2–3 db
- **Olaj, magvak, fűszerek:** extraszűz olívaolaj/repceolaj (~130 ml/hét); sótlan mandula, dió, tökmag 1–1 kis zacskó; pirospaprika, bors, fokhagymapor, oregánó, bazsalikom, kapor, kömény, fahéj

## Mérések
| Mutató | Gyakoriság | Jó jel |
|---|---|---|
| Testsúly | Minden reggel éhgyomorra, vasárnap 7 napos átlag | Az átlag heti 0,4–0,8 kg-mal csökken |
| Derék- és mellbőség | 2 hetente, reggel, laza kilégzéskor | A derékbőség fokozatosan csökken |
| Erőszint | Minden edzésen | Stagnál vagy nő |
| Vérnyomás és pulzus | Reggel és este, 5 perc nyugodt ülés után | Trendszinten csökkenő vagy stabil |

### Megtorpanás (2–3 hete nem csökken az átlagsúly; diet break alatt nem vizsgálandó)
1. Rejtett kalóriák ellenőrzése: mérés nélküli olaj, tej/cukor a kávéban, „egy marék” mag, hétvégi csipegetés (+150–300 kcal).
2. Ha a derékbőség legalább 1 cm-rel csökkent, ez vízvisszatartás: 1 hétig ne változzon semmi.
3. Valódi plató (3 hét nulla súly- és derékváltozás): egyetlen korrekció választható: napi +1 000–1 500 lépés VAGY napi −100–150 kcal szénhidrátból/zsírból. A 165 g fehérje nem változhat.

## Regeneráció és biztonság
- Alvás 7–8 óra, hétvégén is azonos lefekvéssel és ébredéssel.
- Kávé délelőtt/kora délutánig, max. 2–3 eszpresszó. Alkohol minimálisan.
- Vérnyomás- vagy koleszterincsökkentő mellett kerülendő a grépfrút és a grépfrútlé. Óvatosan a káliumos sóhelyettesítőkkel (KCl) és a vény nélküli gyulladáscsökkentőkkel (pl. ibuprofén).
- Étkezések után 5–10 perc könnyű séta, lefekvés előtt 3 perc lassú légzés (4 mp orron be, 6 mp szájon ki). Ehhez legyen vezetett légzésanimáció.

## Vizsgálatok (háziorvossal egyeztetve)
- Teljes vérkép + süllyedés / CRP
- Éhgyomri vércukor, HbA1c, igény szerint éhgyomri inzulin
- Lipidprofil: összkoleszterin, LDL, HDL, triglicerid
- Karbamid, kreatinin, eGFR, GOT, GPT, GGT, alkalikus foszfatáz, húgysav
- Nátrium, kálium
- TSH, 25-OH-D-vitamin
- Otthoni 2 hetes vérnyomásnapló (szükség esetén ABPM), nyugalmi EKG; mérlegelendő a terheléses EKG

---

# Mikor kész

Mielőtt késznek mondod, ellenőrizd és javítsd, ami nem teljesül:
- Az étkezések összege minden napon megegyezik a megadott ellenőrző összeggel.
- Az A/B beosztás, a sorozatszám és a gyakorlatváltozat helyes az 1., 2., 5. és 9. héten; a kalóriakeret helyes a 10., 11., 12., 22., 23. és 33. héten.
- Repülőgép módban is elindul, és újraindítás után minden adat megmarad.
- Export, teljes törlés, majd import után pontosan ugyanaz az állapot áll vissza.
- 390 px szélességen sehol nincs vízszintes görgetés vagy levágott szöveg, világos és sötét módban sem.
- Nincs üresen hagyott képernyő, nem működő gomb vagy mintaadat.

A végén írd le röviden, hogyan teszem közzé az appot HTTPS-címen, és hogyan adom a Főképernyőhöz az iPhone-omon.
