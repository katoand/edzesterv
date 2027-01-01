import * as H from './plan'
import type { Exercise, Meal } from './plan'

export type Who = 'ferj' | 'feleseg'
export interface Phase { from: number; to: number; name: string; /** a teljes fogyás hányada a szakasz elején/végén */ f0: number; f1: number; kcal: [number, number]; steps: [number, number]; rest?: boolean }
export interface Load { to: number; name: string; sets: number; setsLabel: string; rir: number; minRir: number; rirLabel: string; cardio: string; steps: [number, number] }
export interface Program {
  who: Who; weeks: number; phases: Phase[]; loads: Load[]; menu: Meal[][]; exercises: Record<'A' | 'B', Exercise[]>
  base: { kcal: number; p: number; c: number; f: number }; floor: number; extraBreak: [number, number]
  water: [string, string]; fiber: string; rate: string; warm: [string, string[]]; cool: [string, string[]]
  rules: string[]; regen: string[]; labs: string[]; numbers: string[]; bp: boolean; body: 'chest' | 'hip'
}

// ---------- közös konyha: [hozzávaló, férj, feleség, mértékegység] ----------
export interface Ingr { name: string; h: number; w: number; unit: string }
const k = (s: string): Ingr[] => s.split(';').map(x => { const [name, h, w, unit = 'g'] = x.trim().split('|'); return { name, h: Number(h), w: Number(w), unit } })
const MON = k('csirkemell (nyers)|180|125;basmati rizs (nyers)|80|50;brokkoli+répa|250|200;repceolaj|10|7')
const WED = k('sovány sertéskaraj (nyers)|170|120;burgonya|350|230;savanyú káposzta|200|150;repceolaj|10|7')
const FRI = k('sovány darált marhahús (5%)|160|110;tk. tészta (nyers)|80|50;natúr passata|200|150;light sajt|20|15;olívaolaj|5|3')
/** Nap → reggeli, ebéd, uzsonna, vacsora. */
export const KITCHEN: Ingr[][][] = [
  [k('zabpehely|60|40;zsírszegény túró|150|100;1,5% tej|150|100|ml;bogyós gyümölcs|100|80;sótlan mandula|15|10'), MON, k('natúr Skyr|170|120;alma|150|120;sótlan dió|15|10'), k('M-es tojás|3|2|db;csirkemellsonka|80|55;tk. kenyér|80|50;paradicsom/paprika/uborka|200|180;olívaolaj|5|3')],
  [k('tk. kenyér|100|60;cottage cheese|40|30;csirkemellsonka|80|60;light sajt|40|25;paprika/uborka/retek|200|180'), MON, k('zsírszegény túró|150|100;banán|110|75;sótlan tökmag|15|10'), k('natúr tonhal|112|85;vörösbab|120|80;vegyes saláta|200|180;olívaolaj|20|12;tk. kenyér|60|40')],
  [k('M-es tojás|3|2|db;olívaolaj|5|3;cottage cheese|100|70;tk. kenyér|80|45;paradicsom/újhagyma/paprika|200|180'), WED, k('natúr Skyr|200|140;zabpehely|30|15;alma|150|100'), k('tk. tortilla|1|1|db;pulykamell (nyers)|150|105;natúr humusz|40|25;zöldség|150|150;olívaolaj|5|3')],
  [k('zabpehely|60|40;zsírszegény túró|150|100;1,5% tej|150|100|ml;banán|110|75;sótlan dió|15|10'), WED, k('cottage cheese|150|100;tk. kenyér|50|35;paprika és uborka|150|150'), k('tőkehal/tilápia|220|155;édesburgonya|200|140;zöldbab|200|150;olívaolaj|15|10')],
  [k('tk. kenyér|100|60;csirkemellsonka|80|60;light sajt|40|25;főtt tojás|1|1|db;zöldség|200|180'), FRI, k('natúr Skyr|200|140;bogyós gyümölcs|100|80;sótlan tökmag|15|10'), k('lecsóalap|300|250;M-es tojás|3|2|db;csirkemellsonka|50|45;repceolaj|5|3;tk. kenyér|80|45')],
  [k('zabpehely|50|35;zsírszegény túró|150|100;M-es tojás|2|1|db;repceolaj|5|3;bogyós gyümölcs|100|80;natúr Skyr|50|50'), FRI, k('natúr Skyr|150|120;alma|150|120;sótlan mandula|15|10'), k('csirkemell (nyers)|160|115;bulgur (nyers)|70|45;uborka|150|150;görög joghurt|80|60;olívaolaj|5|3')],
  [k('M-es tojás|2|2|db;olívaolaj|5|3;tk. kenyér|100|50;natúr humusz|40|25;paradicsom/retek/saláta|200|180'), k('lazacfilé|160|110;basmati rizs (nyers)|75|50;cukkini+spenót|250|200;olívaolaj|5|4'), k('zsírszegény túró|150|110;görög joghurt|40|30;tk. kenyér|50|35;paprika/uborka|100|100'), k('csirkemell (nyers)|200|135;főtt burgonya|200|130;vegyes zöldség|200|180;olívaolaj|5|3;görög joghurt (öntet)|50|40')],
]
/** Külön-külön kimérendő, nem egy edényben készülő étkezések. */
export const SEPARATE = (day: number, slot: number) => slot === 2 || (slot === 0 && [1, 4].includes(day))
// kcal, fehérje, szénhidrát, zsír. A pénteki/szombati ebéd marhahúsra számolva.
const WM = [
  [[388, 27.3, 40.1, 11.2], [451, 36.5, 51, 10.5], [202, 15.1, 19.9, 7], [407, 31, 30.9, 16.7]],
  [[346, 30.5, 35.4, 7.8], [451, 36.5, 51, 10.5], [220, 19.8, 20, 6.2], [423, 32.4, 36.8, 14.6]],
  [[404, 27.4, 30, 18.3], [446, 32.5, 46.6, 14.1], [194, 17.6, 26.4, 1.5], [414, 32.5, 38.8, 13.4]],
  [[423, 26.8, 48, 12.5], [446, 32.5, 46.6, 14.1], [220, 16.8, 24.3, 5.2], [393, 34.4, 33.5, 12.3]],
  [[394, 33.4, 35, 12.1], [431, 36, 40.1, 12.2], [181, 19.1, 13.9, 5.1], [409, 28.8, 32.3, 16.8]],
  [[400, 33.3, 33.8, 12.9], [431, 36, 40.1, 12.2], [196, 15.7, 20.2, 5.6], [389, 38.5, 39.3, 7.4]],
  [[403, 21.2, 33.8, 19.1], [486, 29.4, 45, 20.4], [236, 24.3, 24.3, 3.3], [357, 39.2, 32.6, 7]],
]
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const wMenu: Meal[][] = H.MENU.map((d, i) => d.map((m, j) => {
  const [kcal, p, c, f] = WM[i][j]
  return { slot: m.slot, double: m.double, name: m.name, desc: cap(KITCHEN[i][j].map(x => `${x.w} ${x.unit === 'db' ? '' : x.unit + ' '}${x.name}`).join(', ')), kcal, p, c, f }
}))

const ex = (rows: string): Exercise[] => rows.trim().split('\n').map(r => {
  const [id, name, early, late, n, reps, rest, alt] = r.split('|'), [lo, hi] = reps.match(/\d+/g)!.map(Number), t = rest.split('–').map(Number)
  return { id, name, early, late, alt, lo, hi, side: reps.split('/')[1] ?? '', rest: t[0], restMax: t[t.length - 1], fixed2: false, setsText: n }
})
const wEx = {
  A: ex(`A1|Guggolás székre|Szélesebb terpesz, lábfej picit kifelé, sarok lent|Goblet guggolás 1 kézisúlyzóval|2–3|10–12|90|Székre érintés kapaszkodva
A2|Csípőemelés|Glute bridge, miniband a térdek fölött, 2 mp fent|Kézisúlyzóval a csípőn|3|12–15|60–90|Szalag nélkül, kisebb mozgás
A3|Emelt fekvőtámasz|Konyhapultról vagy stabil asztalról|Alacsonyabb padról / térden|2–3|8–12|90|Falról végzett fekvőtámasz
A4|Evezés (hát)|Gumiszalagos evezés állva/ülve|Egykezes evezés kézisúlyzóval|2–3|10–15|60–90|Könnyebb szalag, ülve
A5|Oldalazó lépés|Miniband a térdek fölött („Monster walk”)|Fekve oldalsó lábemelés szalaggal|2–3|12–15/irány|60|Falnak dőlve oldalra emelés
A6|„Dead Bug” (törzs)|Ellentétes kar–láb lassú nyújtása|Lassabban, 2 mp megállással|2–3|8–10/oldal|60|Csak sarokérintés váltva`),
  B: ex(`B1|Román felhúzás|Gumiszalag a talp alatt, egyenes hát|Kézisúlyzós román felhúzás, 3 mp leengedés|3|10–12|90|Csípőhajlítás testsúllyal
B2|Fellépés|Fellépés alacsony lépcsőfokra/fellépőre|Osztott guggolás kézisúlyzókkal|2–3|8–10/láb|90|Statikus kitörés kapaszkodva
B3|Vállból nyomás|Gumiszalagos nyomás ülve|Kézisúlyzós nyomás ülve/állva|2–3|8–12|60–90|Oldalemelés könnyű súllyal
B4|Húzás + lapocka|Szalagos lehúzás ajtóhorgonnyal|Lassított lehúzás + Pull-Apart|2–3|10–15|60–90|Szalag széthúzása mell előtt
B5|„Kagyló” (Clamshell)|Oldalfekvésben térdnyitás minibanddel|2 mp tartással fent|2–3|12–15/oldal|45–60|Ülve térdtávolítás szalaggal
B6|„Bird-Dog” + vádli|Négykézláb ellentétes emelés + vádliemelés|2 mp megállás + nehezített vádli|2–3|8–10/oldal|60|Csak kar vagy csak láb váltva`),
}
const SALT = 'Só legfeljebb 5 g naponta; helyette zöldfűszerek, fokhagyma, citromlé.'
export const PROGRAMS: Record<Who, Program> = {
  ferj: {
    who: 'ferj', weeks: 32, menu: H.MENU, exercises: H.EXERCISES, base: { kcal: 2100, p: 165, c: 214, f: 65 }, floor: 1850, extraBreak: [2600, 2500], water: ['3,0–3,5', '3,5–4,0'], fiber: '30–35', rate: '0,4–0,8', bp: true, body: 'chest',
    warm: ['7–8 perc, fokozatos pulzusemelés', H.WARMUP], cool: ['5–6 perc, lassú pulzuscsökkentés', H.COOLDOWN], rules: H.RULES, regen: H.REGEN.map(r => r.replace(' Ehhez legyen vezetett légzésanimáció.', '')), labs: H.LABS,
    numbers: ['Alapanyagcsere induláskor: 2 020 kcal/nap (Mifflin–St Jeor).', 'Energiafelhasználás: ülő életmóddal 2 424, enyhén aktívan 2 778 kcal/nap.', 'Testtömegindex: 34,6 → 29,3 kg/m².'],
    phases: [
      { from: 1, to: 10, name: '1. Alapozó szakasz', f0: 0, f1: 6 / 17, kcal: [2100, 2100], steps: [7500, 7500] },
      { from: 11, to: 11, name: '1. Diet break', f0: 6 / 17, f1: 6 / 17, kcal: [2600, 2600], steps: [7500, 8000], rest: true },
      { from: 12, to: 21, name: '2. Haladó fogyás', f0: 6 / 17, f1: 11.5 / 17, kcal: [2000, 2000], steps: [8000, 8000] },
      { from: 22, to: 22, name: '2. Diet break', f0: 11.5 / 17, f1: 11.5 / 17, kcal: [2500, 2500], steps: [8000, 8500], rest: true },
      { from: 23, to: 32, name: '3. Célegyenes', f0: 11.5 / 17, f1: 1, kcal: [1950, 2000], steps: [8500, 9000] },
      { from: 33, to: Infinity, name: 'Fenntartás', f0: 1, f1: 1, kcal: [2500, 2600], steps: [8000, 10000] },
    ],
    loads: [
      { to: 2, name: 'Bejáratás', sets: 2, setsLabel: '2', rir: 3, minRir: 2, rirLabel: '3', cardio: 'heti 2× 15 perc kényelmes séta', steps: [4500, 5000] },
      { to: 4, name: 'Volumenépítés', sets: 3, setsLabel: '3', rir: 2, minRir: 2, rirLabel: '2–3', cardio: 'heti 2× 20 perc élénk séta', steps: [5500, 6000] },
      { to: 6, name: 'Terhelésnövelés', sets: 3, setsLabel: '3', rir: 2, minRir: 2, rirLabel: '2', cardio: 'heti 2–3× 20–25 perc tempós séta', steps: [6500, 7000] },
      { to: 8, name: 'Konszolidáció', sets: 3, setsLabel: '3 (alapgyakorlatnál 3–4)', rir: 2, minRir: 2, rirLabel: '2', cardio: 'heti 3× 25–30 perc tempós séta vagy bicikli', steps: [7000, 8000] },
    ],
  },
  feleseg: {
    who: 'feleseg', weeks: 22, menu: wMenu, exercises: wEx, base: { kcal: 1450, p: 115, c: 139, f: 46 }, floor: 1300, extraBreak: [1800, 1750], water: ['2,2–2,5', '2,5–3,0'], fiber: '25–28', rate: '0,35–0,5', bp: false, body: 'hip',
    warm: ['7 perc, közös átmozgatás', ['Helyben járás', 'Váll- és csípőkörzés', 'Mellkasnyitás', '10 sekély guggolás', '10 falról végzett fekvőtámasz', '10–10 óvatos láblendítés előre-hátra és oldalra, kapaszkodva']],
    cool: ['5 perc, lassú levezetés', ['Lassú séta és mély légzés', '30–40 mp csípőhajlító-nyújtás', '30–40 mp farizom-nyújtás („négyes-ülés”)', '30–40 mp combhajlító-nyújtás', '30–40 mp mellizom-nyújtás']],
    rules: ['Közös konyha: a főételek egy edényben készülnek. Tálaláskor a kész étel kb. 60%-a a férjé, 40%-a a feleségé.', 'Nincs helyi zsírégetés: a csípő és a comb feszességét a mérsékelt kalóriadeficit és a farizom-hangsúlyos erősítő edzés együtt hozza meg.', 'Tilos a drasztikus (1 000–1 200 kcal-s) diéta: izomvesztéshez és fáradékonysághoz vezet. A magasabb fehérjebevitel és az ellenállásos edzés a csontsűrűséget és az anyagcserét is védi.', 'Felszerelés: szalagok és egy 3 darabos rövid szövet miniband szett, az 5. héttől erősebb szalag vagy kézisúlyzó.'],
    regen: ['Alvás 7–8 óra: a kevés alvás felerősíti az esti nassolási vágyat.', 'Napi 2,2–2,5 liter víz vagy ízesítetlen tea, edzésnapon 0,3–0,5 literrel több.', SALT + ' Ez a vízvisszatartást is csökkenti.', 'A ciklus 1–2 kg ártalmatlan vízingadozást okozhat. Az aktuális hetet hasonlítsd a 4 héttel korábbihoz is.', 'Lefekvés előtt jót tehet 3 perc lassú légzés (4 mp be, 6 mp ki).'],
    labs: ['Teljes vérkép + vas és ferritin', 'Éhgyomri vércukor és HbA1c', 'Vérzsírprofil, máj- és vesefunkció', 'TSH (pajzsmirigy) és 25-OH-D-vitamin', 'Alap vérnyomásmérés', 'Életkorhoz illeszkedő nőgyógyászati és emlőszűrés'],
    numbers: ['Alapkeret: 1 450 kcal, 115 g fehérje, 138–140 g szénhidrát, 45–48 g zsír.', 'A részletes számítás a Dokumentumok menüpontban, a saját tervedben van.'],
    phases: [
      { from: 1, to: 10, name: '1. Alapozó szakasz', f0: 0, f1: .467, kcal: [1450, 1450], steps: [7500, 7500] },
      { from: 11, to: 11, name: '1. Diet break', f0: .467, f1: .467, kcal: [1800, 1800], steps: [7500, 8000], rest: true },
      { from: 12, to: 21, name: '2. Haladó fogyás', f0: .467, f1: .944, kcal: [1400, 1420], steps: [8000, 8500] },
      { from: 22, to: 22, name: '2. Diet break / Cél', f0: .944, f1: 1, kcal: [1750, 1750], steps: [8500, 8500], rest: true },
      { from: 23, to: Infinity, name: 'Fenntartás', f0: 1, f1: 1, kcal: [1750, 1800], steps: [8000, 10000] },
    ],
    loads: [
      { to: 2, name: 'Bejáratás', sets: 2, setsLabel: '2', rir: 3, minRir: 2, rirLabel: '3', cardio: 'heti 2× 20 perc könnyű séta', steps: [5500, 6000] },
      { to: 4, name: 'Volumenépítés', sets: 3, setsLabel: '3', rir: 2, minRir: 2, rirLabel: '2–3', cardio: 'heti 2× 25 perc élénk séta', steps: [6500, 7000] },
      { to: 6, name: 'Terhelésnövelés', sets: 3, setsLabel: '3', rir: 2, minRir: 2, rirLabel: '2', cardio: 'heti 2–3× 25–30 perc tempós séta', steps: [7500, 7500] },
      { to: 8, name: 'Konszolidáció', sets: 3, setsLabel: '3 (alsótestnél 3–4)', rir: 2, minRir: 1, rirLabel: '1–2', cardio: 'heti 3× 30 perc tempós séta vagy bicikli', steps: [8000, 8500] },
    ],
  },
}
/** Az ezen a telefonon futó program. A store állítja be betöltéskor. */
export let P: Program = PROGRAMS.ferj
export const setWho = (w: Who) => { P = PROGRAMS[w] }

// ---------- közös bevásárlólista (2 főre, 1 hétre) ----------
export const SHOPPING: { cat: string; tip: string; items: string[] }[] = [
  { cat: 'Hús, hal, tojás', tip: '1,5 kg baromfi, 2 doboz tojás', items: ['Csirkemellfilé: 1,22 kg', 'Pulykamellfilé: 255 g', 'Sovány sertéskaraj: ~580 g', 'Sovány darált marhahús (legfeljebb 5% zsír): 540 g', 'Tőkehal/tilápia: ~375 g', 'Lazacfilé: ~270 g', 'Natúr tonhalkonzerv: 2 db', 'Csirkemellsonka (90%+): 510 g', 'Tojás (M): 24 db'] },
  { cat: 'Tejtermékek', tip: '5 doboz túró, 3 nagy Skyr, 3 kis cottage', items: ['Zsírszegény túró: 1 260 g', 'Natúr Skyr: 1 340 g', 'Görög joghurt (2–3%): 300 g', 'Cottage cheese: 490 g', 'Light trappista/mozzarella: 200 g', 'Tej (1,5%): 500 ml'] },
  { cat: 'Pékáru, gabona, konzerv', tip: '2 vekni kenyér, 1 nagy üveg passata', items: ['Tk. kenyér: ~1,12 kg', 'Tk. tortilla lap: 2 db', 'Zabpehely: 330 g', 'Basmati rizs: 385 g', 'Bulgur: 115 g', 'Tk. tészta: 260 g', 'Vörösbab-konzerv: 1 kicsi', 'Humusz: 130 g', 'Natúr passata: 700 ml'] },
  { cat: 'Zöldség, gyümölcs', tip: '2×450 g brokkoli+répa, 1 nagy csomag bogyós', items: ['Burgonya: 1,5 kg', 'Édesburgonya: ~340 g', 'Brokkoli+répa: 900 g', 'Zöldbab: 350 g', 'Cukkini+spenót: ~450 g', 'Savanyú káposzta: 700 g', 'Lecsóalap: 550 g', 'Friss vegyes zöldség: ~4 kg', 'Alma: ~800 g (5–6 db)', 'Banán: ~370 g (3–4 db)', 'Fagyasztott bogyós gyümölcs: 540 g', 'Citrom: 3–4 db'] },
  { cat: 'Olaj, magvak, fűszerek', tip: '1–1 kis zacskó mag', items: ['Olíva-/repceolaj: ~210 g (~230 ml)', 'Sótlan dió: 50 g', 'Sótlan mandula: 50 g', 'Sótlan tökmag: 50 g', 'Pirospaprika, bors, fokhagymapor, oregánó, bazsalikom, kapor, kömény, fahéj'] },
]
