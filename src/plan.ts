// Generált fájl: scripts/gen.py készíti a scripts/terv.md alapján.
export interface Meal { slot: string; double: boolean; name: string; desc: string; kcal: number; p: number; c: number; f: number }
export interface Exercise { id: string; name: string; early: string; late: string; alt: string; lo: number; hi: number; side: string; rest: number; restMax: number; fixed2: boolean; setsText?: string }
export const MENU: Meal[][] = [
 [
  {
   "slot": "Reggeli",
   "double": false,
   "name": "Túrókrémes zabkása",
   "desc": "60 g zabpehely, 150 g zsírszegény túró, 150 ml 1,5% tej, 100 g bogyós gyümölcs (fahéj), 15 g sótlan mandula",
   "kcal": 563,
   "p": 39.1,
   "c": 60.0,
   "f": 17.1
  },
  {
   "slot": "Ebéd",
   "double": true,
   "name": "Fűszeres csirkemell rizzsel",
   "desc": "180 g csirkemell (nyers), 80 g basmati rizs (nyers), 250 g párolt brokkoli+répa, 10 g repceolaj",
   "kcal": 643,
   "p": 52.0,
   "c": 74.1,
   "f": 13.8
  },
  {
   "slot": "Uzsonna",
   "double": false,
   "name": "Skyr almával és dióval",
   "desc": "170 g natúr Skyr, 1 alma (150 g), 15 g sótlan dió",
   "kcal": 281,
   "p": 22.2,
   "c": 28.3,
   "f": 8.5
  },
  {
   "slot": "Vacsora",
   "double": false,
   "name": "Zöldséges-sonkás omlett",
   "desc": "3 M-es tojás, 80 g csirkemellsonka (90%+), 80 g tk. kenyér, 200 g paradicsom/paprika/uborka, 5 g olívaolaj",
   "kcal": 615,
   "p": 48.2,
   "c": 45.9,
   "f": 25.9
  }
 ],
 [
  {
   "slot": "Reggeli",
   "double": false,
   "name": "Magyaros szendvics",
   "desc": "100 g tk. kenyér, 40 g cottage cheese, 80 g csirkemellsonka, 40 g light sajt, 200 g paprika/uborka/retek",
   "kcal": 519,
   "p": 45.8,
   "c": 54.4,
   "f": 11.5
  },
  {
   "slot": "Ebéd",
   "double": false,
   "name": "Hétfőről előre elkészítve",
   "desc": "180 g csirkemell, 80 g basmati rizs, 250 g brokkoli+répa, 10 g olaj",
   "kcal": 643,
   "p": 52.0,
   "c": 74.1,
   "f": 13.8
  },
  {
   "slot": "Uzsonna",
   "double": false,
   "name": "Túrókrémes banán",
   "desc": "150 g zsírszegény túró (fahéj, citromhéj), 1 banán (110 g), 15 g sótlan tökmag",
   "kcal": 315,
   "p": 27.0,
   "c": 32.6,
   "f": 8.9
  },
  {
   "slot": "Vacsora",
   "double": false,
   "name": "Tonhalas babos saláta",
   "desc": "112 g átöblített natúr tonhal, 120 g átöblített vörösbab, 200 g vegyes saláta, 20 g olívaolaj+citrom, 60 g tk. kenyér",
   "kcal": 642,
   "p": 45.8,
   "c": 55.6,
   "f": 24.8
  }
 ],
 [
  {
   "slot": "Reggeli",
   "double": false,
   "name": "Fehérjedús rántotta",
   "desc": "3 M-es tojás, 5 g olívaolaj, 100 g cottage cheese, 80 g tk. kenyér, 200 g paradicsom/újhagyma/paprika",
   "kcal": 612,
   "p": 44.2,
   "c": 48.1,
   "f": 26.4
  },
  {
   "slot": "Ebéd",
   "double": true,
   "name": "Zöldfűszeres karaj burgonyával",
   "desc": "170 g sovány sertéskaraj (nyers), 350 g burgonya, 200 g átöblített savanyú káposzta, 10 g repceolaj",
   "kcal": 640,
   "p": 46.9,
   "c": 69.5,
   "f": 19.2
  },
  {
   "slot": "Uzsonna",
   "double": false,
   "name": "Skyr zabbal és almával",
   "desc": "200 g natúr Skyr, 30 g zabpehely, 1 alma (150 g)",
   "kcal": 319,
   "p": 26.4,
   "c": 46.0,
   "f": 2.7
  },
  {
   "slot": "Vacsora",
   "double": false,
   "name": "Pulykamelles tortilla",
   "desc": "1 nagy tk. tortilla (60 g), 150 g pulykamell (nyers), 40 g natúr humusz, 150 g zöldség, 5 g olívaolaj",
   "kcal": 541,
   "p": 45.7,
   "c": 44.5,
   "f": 18.8
  }
 ],
 [
  {
   "slot": "Reggeli",
   "double": false,
   "name": "Túrókrémes banános zabkása",
   "desc": "60 g zabpehely, 150 g túró, 150 ml 1,5% tej, 1 banán (110 g), 15 g sótlan dió",
   "kcal": 618,
   "p": 39.3,
   "c": 75.0,
   "f": 17.1
  },
  {
   "slot": "Ebéd",
   "double": false,
   "name": "Szerdáról előre elkészítve",
   "desc": "170 g sovány karaj, 350 g burgonya, 200 g savanyú káposzta, 10 g olaj",
   "kcal": 640,
   "p": 46.9,
   "c": 69.5,
   "f": 19.2
  },
  {
   "slot": "Uzsonna",
   "double": false,
   "name": "Sós uzsonna",
   "desc": "150 g cottage cheese, 50 g tk. kenyér, 150 g paprika és uborka",
   "kcal": 291,
   "p": 25.5,
   "c": 33.0,
   "f": 5.4
  },
  {
   "slot": "Vacsora",
   "double": false,
   "name": "Citromos hal tepsis édesburgonyával",
   "desc": "220 g tilápia/tőkehalfilé, 200 g édesburgonya, 200 g párolt zöldbab, 15 g olívaolaj",
   "kcal": 565,
   "p": 49.0,
   "c": 50.0,
   "f": 18.9
  }
 ],
 [
  {
   "slot": "Reggeli",
   "double": false,
   "name": "Sajtos-sonkás reggeli főtt tojással",
   "desc": "100 g tk. kenyér, 80 g csirkemellsonka, 40 g light sajt, 1 főtt tojás, 200 g zöldség",
   "kcal": 563,
   "p": 48.0,
   "c": 53.7,
   "f": 16.0
  },
  {
   "slot": "Ebéd",
   "double": true,
   "name": "Bolognai tk. tészta marhahússal",
   "desc": "160 g sovány darált marhahús (5%), 80 g tk. tészta (nyers), 200 g natúr passata, 20 g light sajt, 5 g olívaolaj",
   "kcal": 645,
   "p": 53.1,
   "c": 62.2,
   "f": 18.2
  },
  {
   "slot": "Uzsonna",
   "double": false,
   "name": "Skyr bogyós gyümölccsel",
   "desc": "200 g natúr Skyr, 100 g bogyós gyümölcs, 15 g sótlan tökmag",
   "kcal": 255,
   "p": 26.3,
   "c": 20.3,
   "f": 7.0
  },
  {
   "slot": "Vacsora",
   "double": false,
   "name": "Magyaros lecsó tojással (szalonna nélkül)",
   "desc": "300 g lecsóalap, 3 M-es tojás, 50 g csirkemellsonka, 5 g repceolaj, 80 g tk. kenyér",
   "kcal": 612,
   "p": 44.2,
   "c": 50.6,
   "f": 25.4
  }
 ],
 [
  {
   "slot": "Reggeli",
   "double": false,
   "name": "Cukormentes zab-túró palacsinta",
   "desc": "50 g zabpehely, 150 g túró, 2 M-es tojás, 5 g repceolaj, tetejére 100 g bogyós gyümölcs + 50 g Skyr",
   "kcal": 599,
   "p": 49.5,
   "c": 48.3,
   "f": 22.2
  },
  {
   "slot": "Ebéd",
   "double": false,
   "name": "Péntekről előre elkészítve",
   "desc": "160 g sovány darált marhahús (5%), 80 g tk. tészta, 200 g passata, 20 g light sajt, 5 g olaj",
   "kcal": 645,
   "p": 53.1,
   "c": 62.2,
   "f": 18.2
  },
  {
   "slot": "Uzsonna",
   "double": false,
   "name": "Alma mandulával",
   "desc": "150 g natúr Skyr, 1 alma (150 g), 15 g sótlan mandula",
   "kcal": 268,
   "p": 20.0,
   "c": 27.5,
   "f": 8.5
  },
  {
   "slot": "Vacsora",
   "double": false,
   "name": "Tepsis csirke bulgurral és tzatzikivel",
   "desc": "160 g csirkemell, 70 g bulgur (nyers), 150 g uborka + 80 g görög joghurt (2–3%), 5 g olívaolaj",
   "kcal": 564,
   "p": 52.3,
   "c": 58.3,
   "f": 11.2
  }
 ],
 [
  {
   "slot": "Reggeli",
   "double": false,
   "name": "Humuszos pirítós tükörtojással",
   "desc": "2 M-es tojás, 5 g olívaolaj, 100 g tk. kenyér, 40 g natúr humusz, 200 g paradicsom/retek/saláta",
   "kcal": 604,
   "p": 30.2,
   "c": 59.0,
   "f": 26.9
  },
  {
   "slot": "Ebéd",
   "double": false,
   "name": "Citromos-kapros lazac rizzsel",
   "desc": "160 g lazacfilé, 75 g basmati rizs (nyers), 250 g cukkini+spenót, 5 g olívaolaj",
   "kcal": 703,
   "p": 42.3,
   "c": 70.3,
   "f": 26.8
  },
  {
   "slot": "Uzsonna",
   "double": false,
   "name": "Könnyű körözött",
   "desc": "150 g túró + 40 g görög joghurt (paprika, kömény, lilahagyma), 50 g tk. kenyér, 100 g paprika/uborka",
   "kcal": 311,
   "p": 31.4,
   "c": 32.9,
   "f": 5.0
  },
  {
   "slot": "Vacsora",
   "double": false,
   "name": "Grillezett csirkemell-saláta",
   "desc": "200 g csirkemell, 200 g főtt burgonya, 200 g vegyes zöldség, 5 g olívaolaj, 50 g görög joghurt öntet",
   "kcal": 514,
   "p": 57.0,
   "c": 46.0,
   "f": 10.1
  }
 ]
]
export const EXERCISES: Record<'A' | 'B', Exercise[]> = {
 "A": [
  {
   "id": "A1",
   "name": "Guggolás székre",
   "early": "Székről felállás–leülés kontrollálva",
   "late": "Goblet guggolás 1 kézisúlyzóval",
   "alt": "Magasabb szék, támaszkodva",
   "lo": 8,
   "hi": 12,
   "side": "",
   "rest": 90,
   "restMax": 120,
   "fixed2": false
  },
  {
   "id": "A2",
   "name": "Emelt fekvőtámasz",
   "early": "Konyhapultról vagy stabil asztalról",
   "late": "Alacsonyabb padról / térdelve",
   "alt": "Falról végzett fekvőtámasz",
   "lo": 8,
   "hi": 12,
   "side": "",
   "rest": 90,
   "restMax": 90,
   "fixed2": false
  },
  {
   "id": "A3",
   "name": "Evezés (hát)",
   "early": "Gumiszalagos evezés ülve/állva",
   "late": "Egykezes evezés kézisúlyzóval",
   "alt": "Könnyebb szalag széken ülve",
   "lo": 10,
   "hi": 15,
   "side": "",
   "rest": 90,
   "restMax": 90,
   "fixed2": false
  },
  {
   "id": "A4",
   "name": "Csípőemelés",
   "early": "Glute bridge hanyatt fekve",
   "late": "Súllyal/táskával a csípőn",
   "alt": "Rövidebb mozgástartomány",
   "lo": 10,
   "hi": 15,
   "side": "",
   "rest": 60,
   "restMax": 90,
   "fixed2": false
  },
  {
   "id": "A5",
   "name": "„Dead Bug” (törzs)",
   "early": "Hanyatt ellentétes kar–láb nyújtás",
   "late": "Lassabban, enyhe ellenállással",
   "alt": "Csak váltott lábérintés talajra",
   "lo": 8,
   "hi": 10,
   "side": "oldal",
   "rest": 60,
   "restMax": 60,
   "fixed2": false
  },
  {
   "id": "A6",
   "name": "Lapockazárás",
   "early": "Band pull-apart mell előtt",
   "late": "Ugyanaz erősebb szalaggal",
   "alt": "Szalag nélküli lapockazárás",
   "lo": 12,
   "hi": 15,
   "side": "",
   "rest": 60,
   "restMax": 60,
   "fixed2": true
  }
 ],
 "B": [
  {
   "id": "B1",
   "name": "Csípőhajlítás",
   "early": "Román felhúzás gumiszalaggal",
   "late": "Román felhúzás 2 kézisúlyzóval",
   "alt": "Good morning testsúllyal",
   "lo": 10,
   "hi": 12,
   "side": "",
   "rest": 90,
   "restMax": 120,
   "fixed2": false
  },
  {
   "id": "B2",
   "name": "Fellépés",
   "early": "Kis lépcsőfokra/fellépőre lépés",
   "late": "Osztott guggolás kapaszkodva",
   "alt": "Sekély statikus kitörés",
   "lo": 8,
   "hi": 10,
   "side": "láb",
   "rest": 90,
   "restMax": 90,
   "fixed2": false
  },
  {
   "id": "B3",
   "name": "Vállból nyomás",
   "early": "Gumiszalagos nyomás ülve",
   "late": "Kézisúlyzós nyomás ülve",
   "alt": "Oldalemelés kis súllyal",
   "lo": 8,
   "hi": 12,
   "side": "",
   "rest": 90,
   "restMax": 90,
   "fixed2": false
  },
  {
   "id": "B4",
   "name": "Függőleges húzás",
   "early": "Szalagos lehúzás (ajtóhorgonnyal)",
   "late": "Erősebb szalag, 2 mp leengedés",
   "alt": "Szalagos „Y–T” vállhúzás",
   "lo": 10,
   "hi": 15,
   "side": "",
   "rest": 90,
   "restMax": 90,
   "fixed2": false
  },
  {
   "id": "B5",
   "name": "„Bird-Dog” (törzs)",
   "early": "Négykézláb ellentétes kar–láb",
   "late": "2 mp megállítás a végponton",
   "alt": "Csak kar vagy csak láb váltva",
   "lo": 8,
   "hi": 10,
   "side": "oldal",
   "rest": 60,
   "restMax": 60,
   "fixed2": false
  },
  {
   "id": "B6",
   "name": "Vádliemelés",
   "early": "Lassú kétlábas vádliemelés",
   "late": "Kézisúlyzóval a kézben lassan",
   "alt": "Széktámlába kapaszkodva",
   "lo": 12,
   "hi": 15,
   "side": "",
   "rest": 60,
   "restMax": 60,
   "fixed2": true
  }
 ]
}
export const WARMUP: string[] = [
 "2 perc helyben járás laza karmozgással",
 "10–10 vállkörzés előre/hátra és 5–5 lassú csípőkörzés",
 "10 mellkasnyitás hátrahúzott lapockával",
 "10 sekély guggolás székre érintésig",
 "10 falról végzett könnyű fekvőtámasz"
]
export const COOLDOWN: string[] = [
 "2 perc lassú séta és mély hasi légzés (4 mp orron be, 6 mp szájon ki)",
 "30–40 mp mellizom-nyújtás ajtófélfánál",
 "30–40 mp álló csípőhajlító-nyújtás",
 "30–40 mp combhajlító- és vádlinyújtás széktámasznál"
]
export const SHOPPING: { cat: string; items: string[] }[] = [
 {
  "cat": "Hús, hal, tojás",
  "items": [
   "csirkemellfilé ~750 g",
   "pulykamellfilé ~150 g (vagy összesen 900 g csirkemell)",
   "sovány sertéskaraj ~350–400 g",
   "sovány darált marhahús (legfeljebb 5% zsír) 320 g",
   "tilápia/tőkehalfilé ~220–250 g",
   "lazacfilé ~160 g",
   "natúr tonhalkonzerv 1 db (~112 g töltőtömeg)",
   "csirkemellsonka (90%+ hús) 300 g",
   "M-es tojás 14 db"
  ]
 },
 {
  "cat": "Tejtermék",
  "items": [
   "zsírszegény túró (0,5–1,5%) 750 g",
   "natúr Skyr 800–1 000 g",
   "natúr görög joghurt (2–3%) 200 g",
   "natúr cottage cheese 300 g",
   "light trappista vagy mozzarella 125–150 g",
   "1,5% tej 1 l"
  ]
 },
 {
  "cat": "Pékáru, gabona, konzerv",
  "items": [
   "tk. kenyér 700 g",
   "tk. tortilla 1 csomag",
   "zabpehely 500 g",
   "basmati rizs 500 g",
   "bulgur 500 g",
   "tk. tészta 500 g",
   "vörösbab-konzerv 1 kicsi",
   "natúr humusz 150–200 g",
   "natúr, sószegény passata 500 ml"
  ]
 },
 {
  "cat": "Zöldség, gyümölcs",
  "items": [
   "burgonya 1 kg",
   "édesburgonya ~200 g",
   "brokkoli+répa keverék 500 g",
   "zöldbab 200 g",
   "cukkini+spenót ~250 g",
   "savanyú káposzta 400–500 g",
   "paradicsom ~600 g",
   "TV-paprika ~600 g",
   "kígyóuborka 2 db",
   "saláta/rukkola 2 db",
   "retek",
   "hagyma",
   "fokhagyma",
   "alma 3 db",
   "banán 2 db",
   "fagyasztott bogyós gyümölcs 300 g",
   "citrom 2–3 db"
  ]
 },
 {
  "cat": "Olaj, magvak, fűszerek",
  "items": [
   "extraszűz olívaolaj/repceolaj (~130 ml/hét)",
   "sótlan mandula, dió, tökmag 1–1 kis zacskó",
   "pirospaprika, bors, fokhagymapor, oregánó, bazsalikom, kapor, kömény, fahéj"
  ]
 }
]
export const LABS: string[] = [
 "Teljes vérkép + süllyedés / CRP",
 "Éhgyomri vércukor, HbA1c, igény szerint éhgyomri inzulin",
 "Lipidprofil: összkoleszterin, LDL, HDL, triglicerid",
 "Karbamid, kreatinin, eGFR, GOT, GPT, GGT, alkalikus foszfatáz, húgysav",
 "Nátrium, kálium",
 "TSH, 25-OH-D-vitamin",
 "Otthoni 2 hetes vérnyomásnapló (szükség esetén ABPM), nyugalmi EKG; mérlegelendő a terheléses EKG"
]
export const REGEN: string[] = [
 "Alvás 7–8 óra, hétvégén is azonos lefekvéssel és ébredéssel.",
 "Kávé délelőtt/kora délutánig, max. 2–3 eszpresszó. Alkohol minimálisan.",
 "Vérnyomás- vagy koleszterincsökkentő mellett kerülendő a grépfrút és a grépfrútlé. Óvatosan a káliumos sóhelyettesítőkkel (KCl) és a vény nélküli gyulladáscsökkentőkkel (pl. ibuprofén).",
 "Étkezések után 5–10 perc könnyű séta, lefekvés előtt 3 perc lassú légzés (4 mp orron be, 6 mp szájon ki). Ehhez legyen vezetett légzésanimáció."
]
export const RULES: string[] = [
 "Nincs helyi zsírégetés: a mell- és hasi zsír nem éghető le célzott gyakorlatokkal, de a zsigeri zsír a kalóriadeficitre jellemzően az elsők között csökken.",
 "Vérnyomáskímélő edzés: tilos visszatartani a levegőt. Erőkifejtésnél kilégzés, visszaengedésnél belégzés. Nincs bukásig vitt sorozat és ugrálás.",
 "Felszerelés: 1–4. hét saját testsúly, gumiszalag-szett, stabil szék. 5–8. hét erősebb szalag vagy állítható kézisúlyzó-pár."
]
