// Elkészítési javaslatok. A {név} a KITCHEN hozzávalójára hivatkozik: a mennyiség egy vagy két főre, dupla adagnál és csere után is onnan jön.
// Az `of` mezős lépéseket csere esetén az ALT táblázat lépései váltják fel.
import type { CookRow } from './logic'

export interface Step { t: string; /** időzítő percben */ min?: number; of?: string }
export interface Recipe { active: number; total: number; tools: string; steps: Step[]; serve: string; spice: string; keep: string; /** sütési mód cseréhez */ mode?: 'pan' | 'oven' | 'sauce' | 'cold'; bad?: Record<string, string> }
const s = (t: string, min?: number, of?: string): Step => ({ t, min, of })
const CHICK = 'Kész, ha a legvastagabb részén átvágva sehol sem rózsaszín, és a leve áttetsző (maghő 74 °C).'
const FRESH = 'Frissen a legjobb.'
const BOX = 'Ami holnapra marad, azt 2 órán belül (a rizst 1 órán belül) tedd hűtőbe lapos, zárt dobozban, és másnap edd meg.'
const SWEET = { 'natúr Skyr': 'Hígabb a túrónál, ezért krémesebb lesz. Külön víz már nem kell bele.', 'cottage cheese': 'Villával törd át vagy turmixold simára.', 'tejsavófehérje vízzel': 'Keverd simára 3–4 evőkanál hideg vízzel. Forró ételhez csak a tűzről levéve, pár perc hűlés után add, különben kicsomósodik.' }
const BREAD = 'Kenyér nélkül ez nem szendvics: a köretet főzd meg, hagyd langyosra hűlni, és a többi hozzávalóval tálban keverd össze.'
const noBread = Object.fromEntries(['basmati rizs (nyers)', 'bulgur (nyers)', 'kuszkusz (nyers)', 'tk. tészta (nyers)', 'burgonya', 'édesburgonya'].map(x => [x, BREAD]))

export const RECIPES: (Recipe | null)[][] = [
  [ // hétfő
    { active: 5, total: 10, tools: 'kis lábas, mérleg', steps: [
      s('Tedd a lábasba a zabot és a tejet ({zabpehely}, {tej}), és önts hozzá annyi vizet, hogy ujjnyival ellepje.'),
      s('Kis lángon, kevergetve főzd. Kész, ha a zab megpuhult, és a kása lassan folyik le a kanálról.', 5),
      s('Vedd le a tűzről, várj 1 percet, majd keverd bele: {túró}. Ha túl sűrű, lazítsd kevés vízzel.', 1),
      s('Oszd tálakba, és szórd rá: {bogyós}, {mandula}. A fagyasztott gyümölcs a meleg kásán 2 perc alatt kienged.')],
      serve: 'A kása kb. 60%-a a férjé, 40%-a a feleségé; a gyümölcsöt és a mandulát mérd ki külön.', spice: 'Fahéj, vanília, reszelt citromhéj.', keep: 'Este is beáztatható hűtőben; reggel csak át kell melegíteni.', bad: { 'olívaolaj': 'Édes kásához az olívaolaj nem illik: inkább diót vagy tökmagot válassz.' } },
    { active: 25, total: 35, tools: 'fedős lábas, nagy serpenyő, mérleg', mode: 'pan', steps: [
      s('Öblítsd át a rizst ({basmati}), önts rá másfélszeres térfogatú vizet, és forrald fel. Fedd le, és a legkisebb lángon főzd. Kész, ha a víz teljesen eltűnt.', 12, 'basmati'),
      s('Vedd le a tűzről a rizst, és fedő alatt hagyd állni, majd villával lazítsd fel.', 8, 'basmati'),
      s('Mérd ki mérlegen az olajat ({olaj}). Ez lesz a serpenyőben, több ne kerüljön bele.'),
      s('Csíkozd fel a csirkét ({csirkemell}, nyersen mérve), és forgasd össze pirospaprikával, reszelt fokhagymával, borssal és pár csepp citromlével.', undefined, 'csirkemell'),
      s('Forrósítsd fel az olajat nagy serpenyőben, közepesen erős lángon, és pirítsd rajta a csirkét, közben 2–3-szor forgasd át. Ha nem fér el egy rétegben, két adagban süsd. ' + CHICK, 7, 'csirkemell'),
      s('Ugyanabban a serpenyőben, 4 evőkanál vízzel, fedő alatt párold a zöldséget: {brokkoli}. Kész, ha a villa könnyen belemegy, de még roppan.', 6)],
      serve: 'Oszd kétfelé a mai és a holnapi adagot. Mindkét napon kb. 60% a férjé, 40% a feleségé.', spice: 'Füstölt paprika, fokhagyma, oregánó, a végén citromlé.', keep: BOX },
    { active: 5, total: 5, tools: 'két tál, kés', steps: [
      s('Mérd tálakba: {Skyr}.'), s('Mosd meg, és héjával együtt kockázd fel: {alma}. Pár csepp citromlével nem barnul meg.'), s('Keverd össze, és szórd a tetejére durvára vágva: {dió}.')],
      serve: 'Külön mérd ki mindkettőtöknek a táblázat szerint.', spice: 'Fahéj, vanília.', keep: 'Dobozban elvihető; a diót evés előtt szórd rá.', bad: { 'olívaolaj': 'Skyrhez az olívaolaj nem illik: inkább mandulát vagy tökmagot válassz.' } },
    { active: 12, total: 15, tools: 'nagy tapadásmentes serpenyő fedővel, tál', steps: [
      s('Kockázd fel a zöldséget és a sonkát: {paradicsom}, {sonka}. A zöldség egyharmadát tedd félre nyersen.'),
      s('Mérd ki mérlegen az olajat ({olaj}), és közepes lángon pirítsd benne a zöldséget, majd az utolsó percben a sonkát. Kész, ha a zöldség leve elpárolgott.', 4),
      s('Verd fel villával a tojást ({tojás}) borssal és 1–2 evőkanál vízzel, majd öntsd a serpenyőbe.'),
      s('Vedd kis lángra, és fedd le. Kész, ha a teteje sem folyik már, de még fényes.', 5),
      s('Közben pirítsd meg a kenyeret: {kenyér}.', undefined, 'kenyér')],
      serve: 'Az omlettet kb. 60/40 arányban vágd ketté, mellé a nyers zöldség és a kimért kenyér.', spice: 'Metélőhagyma, bazsalikom, bors. A sonka már sós.', keep: FRESH },
  ],
  [ // kedd
    { active: 8, total: 8, tools: 'kés, vágódeszka', steps: [
      s('Szeleteld fel a zöldséget: {paprika}.'), s('Kend meg a kenyeret ({kenyér}) ezzel: {cottage}.'), s('Rakd rá a sonkát és a sajtot ({sonka}, {sajt}), a tetejére zöldség kerüljön, a többit edd mellé.')],
      serve: 'A kenyeret, a sonkát és a sajtot külön mérd ki a táblázat szerint.', spice: 'Pirospaprika, bors, újhagyma a cottage cheese-be. A sonka és a sajt sós, ezt ne sózd.', keep: 'Becsomagolva, hűtve délig eláll.', bad: noBread },
    null,
    { active: 4, total: 4, tools: 'tál, villa', steps: [
      s('Törd össze villával a banánt: {banán}.'), s('Keverd simára ezzel: {túró}. Ha túl sűrű, adj hozzá 1–2 evőkanál vizet.'), s('Szórd a tetejére: {tökmag}.')],
      serve: 'Külön mérd ki mindkettőtöknek a táblázat szerint.', spice: 'Fahéj, reszelt citromhéj, vanília.', keep: 'Készítsd frissen, mert a banán megbarnul.', bad: { 'olívaolaj': 'Banános krémhez az olívaolaj nem illik: inkább diót vagy mandulát válassz.' } },
    { active: 12, total: 12, tools: 'szűrő, nagy tál', mode: 'cold', steps: [
      s('Öntsd szűrőbe a babot ({vörösbab}), és hideg vízzel öblítsd, amíg a víz már nem habzik. Hagyd lecsepegni.', 2),
      s('Nyomkodd ki a tonhalat ({tonhal}), öblítsd át hideg vízzel, és villával szedd darabokra.', undefined, 'tonhal'),
      s('Keverd ki az öntetet: {olaj}, 2 evőkanál citromlé, reszelt fokhagyma, bors.'),
      s('Tépd nagy tálba a salátát ({saláta}), add hozzá a többit és vékonyra szelt hagymát, és forgasd össze az öntettel.'),
      s('Pirítsd meg hozzá a kenyeret: {kenyér}.', undefined, 'kenyér')],
      serve: 'A salátát kb. 60/40 arányban oszd el, a kenyeret mérd ki külön.', spice: 'Citromlé, lilahagyma, oregánó, bors.', keep: 'Öntet nélkül, hűtve másnapig eláll.' },
  ],
  [ // szerda
    { active: 8, total: 8, tools: 'tapadásmentes serpenyő, tál', steps: [
      s('Aprítsd fel a zöldséget, a felét tedd félre köretnek: {paradicsom}.'), s('Mérd ki az olajat ({olaj}), és közepes lángon pirítsd rajta a zöldség másik felét. Kész, ha megpuhult.', 2),
      s('Vedd kis lángra, öntsd rá a felvert tojást ({tojás}), és lassan tologasd. Kész, ha krémes, de nincs benne folyós fehérje.', 3),
      s('Vedd le a tűzről, és forgasd bele: {cottage}.'), s('Pirítsd meg a kenyeret: {kenyér}.', undefined, 'kenyér')],
      serve: 'A rántottát kb. 60/40 arányban oszd el, a kenyeret mérd ki külön.', spice: 'Újhagyma, bors, pirospaprika.', keep: FRESH },
    { active: 25, total: 50, tools: 'sütőpapíros tepsi, serpenyő, fedős lábas', mode: 'pan', steps: [
      s('Melegítsd elő a sütőt 200 °C-ra (légkeverésnél 180 °C). Mérd ki mérlegen az olajat ({olaj}): a fele a köretre, a fele a húshoz megy.'),
      s('Vágd 2 cm-es kockákra a burgonyát ({burgonya}), forgasd össze a kimért olaj felével és rozmaringgal, és egy rétegben terítsd a tepsire.', undefined, 'burgonya'),
      s('Told a sütőbe, félidőben forgasd át. Kész, ha a széle aranybarna, és a villa könnyen belemegy.', 35, 'burgonya'),
      s('Öblítsd át hideg vízzel és nyomkodd ki a káposztát ({káposzta}), majd kevés vízzel és köménnyel, fedő alatt párold puhára.', 20),
      s('Dörzsöld be a karajt ({karaj}, nyersen mérve) zöldfűszerekkel, borssal, fokhagymával. A maradék olajjal közepesen erős lángon süsd, félidőben fordítsd meg. Kész, ha a közepe már csak halvány rózsaszín (maghő 63 °C).', 7, 'karaj'),
      s('Pihentesd a karajt letakarva, hogy szaftos maradjon.', 3, 'karaj')],
      serve: 'Oszd kétfelé a mai és a holnapi adagot. A karajt a nyers grammok aránya szerint, a köretet kb. 60/40 arányban mérd ki.', spice: 'Rozmaring, kakukkfű, kömény, fokhagyma, bors. A káposzta sós, mást ne sózz.', keep: BOX, bad: { ...Object.fromEntries(['basmati rizs (nyers)', 'bulgur (nyers)', 'kuszkusz (nyers)', 'tk. tészta (nyers)', 'édesburgonya'].map(x => [x, 'Ehhez a körethez nem kell a sütő, a tűzhelyen készül. A köretre szánt fél adag olajat a végén locsold rá.'])), 'tk. kenyér': 'Kenyérrel nem kell a sütő: a karajt és a káposztát friss kenyérrel tálald, holnapra is frissen szeletelve.' } },
    { active: 4, total: 14, tools: 'két tál', steps: [
      s('Keverd össze: {Skyr}, {zabpehely} és 2–3 evőkanál víz.'), s('Hagyd állni, hogy a zab megpuhuljon.', 10), s('Reszeld vagy kockázd bele: {alma}.')],
      serve: 'Külön mérd ki mindkettőtöknek a táblázat szerint.', spice: 'Fahéj, citromhéj.', keep: 'Előző este is összekeverhető, hűtőben reggelig krémesebb lesz.' },
    { active: 12, total: 15, tools: 'serpenyő, kés', mode: 'pan', steps: [
      s('Vágd vékony csíkokra a zöldséget: {zöldség}.'),
      s('Mérd ki mérlegen az olajat: {olaj}.'),
      s('Vágd ujjnyi csíkokra a pulykát ({pulykamell}, nyersen mérve), és forgasd össze pirospaprikával, köménnyel, fokhagymával. A kimért olajon, erős lángon, egy rétegben pirítsd. ' + CHICK, 6, 'pulykamell'),
      s('Melegítsd át száraz serpenyőben a lapokat, oldalanként kb. fél percig, hogy ne törjenek: {tortilla}.', 1),
      s('Kend meg humusszal ({humusz}), halmozd rá a tölteléket és a zöldség egy részét, hajtsd be az alját, és szorosan tekerd fel. A többi zöldséget edd mellé.')],
      serve: 'Fejenként 1 tortilla; a húst és a humuszt a táblázat szerint oszd el.', spice: 'Füstölt paprika, római kömény, citromlé, friss koriander.', keep: 'A töltelék másnapig eláll hűtőben, a tortillát frissen töltsd.' },
  ],
  [ // csütörtök
    { active: 6, total: 10, tools: 'kis lábas, mérleg', steps: [
      s('Tedd a lábasba a zabot és a tejet ({zabpehely}, {tej}), és önts hozzá annyi vizet, hogy ujjnyival ellepje.'),
      s('Karikázd fel a banánt ({banán}), a felét főzd bele, ez édesíti. Kis lángon kevergesd. Kész, ha a zab puha, a banán szétfőtt.', 5),
      s('Vedd le a tűzről, várj 1 percet, majd keverd bele: {túró}.', 1), s('Tedd a tetejére a maradék banánt, és szórd meg: {dió}.')],
      serve: 'A kása kb. 60%-a a férjé, 40%-a a feleségé; a diót mérd ki külön.', spice: 'Fahéj, kakaópor cukor nélkül, vanília.', keep: FRESH, bad: { 'olívaolaj': 'Édes kásához az olívaolaj nem illik: inkább mandulát vagy tökmagot válassz.' } },
    null,
    { active: 5, total: 5, tools: 'két tál, kés', steps: [s('Vágd hasábokra a zöldséget: {paprika és uborka}.'), s('Ízesítsd fűszerekkel: {cottage}.'), s('Tálald kenyérrel: {kenyér}. Mártogatni vagy kenni is jó.')],
      serve: 'Külön mérd ki mindkettőtöknek a táblázat szerint.', spice: 'Bors, metélőhagyma, kapor, pirospaprika.', keep: 'Dobozban, hűtve délutánig eláll.', bad: noBread },
    { active: 15, total: 45, tools: 'nagy tepsi, sütőpapír', mode: 'oven', steps: [
      s('Melegítsd elő a sütőt 200 °C-ra (légkeverésnél 180 °C). Mérd ki mérlegen az olajat ({olaj}): a fele a köretre, a fele a halra vagy húsra megy.'),
      s('Vágd 1,5 cm-es kockákra az édesburgonyát ({édesburgonya}), és forgasd össze a kimért olaj felével.', undefined, 'édesburgonya'),
      s('Terítsd egy rétegben a tepsire, és süsd elő. Kész, ha a széle már puhul.', 20, 'édesburgonya'),
      s('Tedd a tepsire a zöldbabot is ({zöldbab}), csorgass rá kevés vizet, és süsd tovább.', 5),
      s('Itasd szárazra a halat ({tőkehal}, nyersen mérve), fektesd a zöldség mellé, csorgasd rá a maradék olajat, és tegyél rá citromkarikát, kaprot, borsot. Süsd készre. Kész, ha villával könnyen lemezekre válik, és már nem áttetsző (maghő 63 °C).', 13, 'tőkehal')],
      serve: 'A halat a grammok aránya szerint, a zöldséget kb. 60/40 arányban oszd el. Tálaláskor facsarj rá citromot.', spice: 'Kapor, petrezselyem, fokhagyma, citromhéj.', keep: FRESH, bad: {
        ...Object.fromEntries(['csirkemell', 'pulykamell', 'sovány sertéskaraj', 'sovány darált marhahús (5%)'].map(x => [x, 'Tovább sül, mint a hal: a húst 5–8 perccel a köret után már tedd a tepsire, a zöldbabot csak az utolsó 15 percre.'])),
        ...Object.fromEntries(['basmati rizs (nyers)', 'bulgur (nyers)', 'kuszkusz (nyers)', 'tk. tészta (nyers)', 'burgonya', 'tk. kenyér'].map(x => [x, 'A köret a tűzhelyen készül, a tepsin csak a zöldbab és a hal sül. A köretre szánt fél adag olajat a végén locsold rá.'])) } },
  ],
  [ // péntek
    { active: 7, total: 15, tools: 'kis lábas, kés', steps: [
      s('Tedd forrásban lévő vízbe a tojást ({főtt tojás}), és főzd keményre.', 10), s('Hűtsd le hideg vízben, így könnyebb meghámozni.', 2),
      s('Szeleteld fel a zöldséget: {zöldség}.'), s('Tálald a kenyérrel, a sonkával és a sajttal: {kenyér}, {sonka}, {sajt}.')],
      serve: 'Fejenként 1 tojás; a többit külön mérd ki a táblázat szerint.', spice: 'Bors, pirospaprika, metélőhagyma.', keep: 'A tojás előző nap is megfőzhető, héjában, hűtőben.', bad: noBread },
    { active: 20, total: 35, tools: 'nagy serpenyő, nagy lábas, szűrő', mode: 'sauce', steps: [
      s('Tegyél fel bő vizet forrni a körethez, só nélkül.'),
      s('Mérd ki az olajat ({olaj}), és közepes lángon dinszteld meg rajta a finomra vágott hagymát és fokhagymát, kevés vízzel. Kész, ha a hagyma üveges.', 4),
      s('Vedd erősre a lángot, tedd bele a darált húst ({marhahús}, nyersen mérve), és fakanállal morzsold szét. Kész, ha a leve elpárolgott, és sehol sem rózsaszín (maghő 71 °C).', 8, 'marhahús'),
      s('Öntsd hozzá a passatát ({passata}) és egy kis vizet, szórd meg oregánóval, bazsalikommal, és kis lángon főzd sűrűre.', 15),
      s('Közben főzd ki a tésztát ({tészta}) a csomagoláson írt ideig, kb. 9 percig. Kész, ha a közepe még kicsit harapható. Szűrd le, és forgasd a szószba.', 9, 'tészta'),
      s('Tálaláskor reszeld rá: {sajt}.')],
      serve: 'Oszd kétfelé a mai és a holnapi adagot. Mindkét napon kb. 60% a férjé, 40% a feleségé. A sajtot frissen, naponta szórd rá.', spice: 'Oregánó, bazsalikom, babérlevél, fokhagyma, bors, egy csepp ecet.', keep: BOX },
    { active: 3, total: 3, tools: 'két tál', steps: [s('Mérd tálakba: {Skyr}.'), s('Tedd rá a gyümölcsöt ({bogyós}); a fagyasztottat előbb hagyd kiengedni.'), s('Szórd meg: {tökmag}.')],
      serve: 'Külön mérd ki mindkettőtöknek a táblázat szerint.', spice: 'Vanília, citromhéj, menta.', keep: 'Dobozban elvihető; a magot evés előtt szórd rá.', bad: { 'olívaolaj': 'Skyrhez az olívaolaj nem illik: inkább diót vagy mandulát válassz.' } },
    { active: 12, total: 25, tools: 'nagy serpenyő fedővel', steps: [
      s('Mérd ki az olajat ({olaj}), dinszteld meg rajta a vékonyra szelt hagymát, majd húzd le a tűzről, és keverj bele egy teáskanál pirospaprikát.', 3),
      s('Tedd hozzá a lecsóalapot ({lecsóalap}), és fedő alatt, közepes lángon párold. Kész, ha a paprika puha.', 12), s('Vedd le a fedőt, keverd bele a felkockázott sonkát ({sonka}), és főzd el a fölösleges levét.', 3),
      s('Öntsd rá a felvert tojást ({tojás}), és kis lángon lassan forgasd át. Kész, ha a tojás megszilárdult, de még szaftos.', 3), s('Szeleteld fel hozzá a kenyeret: {kenyér}.', undefined, 'kenyér')],
      serve: 'A lecsót kb. 60/40 arányban oszd el, a kenyeret mérd ki külön.', spice: 'Pirospaprika, fokhagyma, bors, kevés csípős paprika.', keep: 'Tojás nélkül a lecsó 2 napig eláll hűtőben.' },
  ],
  [ // szombat
    { active: 18, total: 25, tools: 'turmixgép, nagy tapadásmentes serpenyő', steps: [
      s('Turmixold simára: {zabpehely}, {túró}, {tojás}. Ha túl sűrű, adj hozzá 1–2 evőkanál vizet.'), s('Hagyd állni, hogy a zab megszívja magát.', 5),
      s('Mérd ki az olajat ({olaj}), és ecsettel vagy papírral kend ki vele vékonyan a serpenyőt. Közepes lángon melegítsd fel.'),
      s('Süss tenyérnyi palacsintákat. Akkor fordítsd meg, ha a teteje már matt és a széle megemelhető. A második oldalnak 1–2 perc elég.', 3), s('Tedd rá a gyümölcsöt és a joghurtot: {bogyós}, {Skyr}.')],
      serve: 'A palacsinták kb. 60%-a a férjé, 40%-a a feleségé; a feltétet a táblázat szerint mérd ki.', spice: 'Fahéj, vanília, citromhéj.', keep: 'A kész palacsinta másnapig eláll hűtőben, serpenyőben melegíthető.', bad: { 'natúr Skyr': 'Skyrrel a tészta hígabb: hagyd 10 percig állni, és kisebb palacsintákat süss.', 'tejsavófehérje vízzel': 'Fehérjeporral a tészta könnyen száraz lesz: csak annyi vizet adj hozzá, hogy sűrűn folyjon, és kis lángon süsd. Skyrrel jobb lesz.' } },
    null,
    { active: 4, total: 4, tools: 'két tál, kés', steps: [s('Mérd tálakba: {Skyr}.'), s('Mosd meg, és héjával együtt kockázd fel: {alma}.'), s('Szórd meg durvára vágva: {mandula}.')],
      serve: 'Külön mérd ki mindkettőtöknek a táblázat szerint.', spice: 'Fahéj, vanília.', keep: 'Dobozban elvihető; a mandulát evés előtt szórd rá.', bad: { 'olívaolaj': 'Skyrhez az olívaolaj nem illik: inkább diót vagy tökmagot válassz.' } },
    { active: 15, total: 40, tools: 'tepsi, sütőpapír, fedős lábas, reszelő', mode: 'oven', steps: [
      s('Melegítsd elő a sütőt 200 °C-ra (légkeverésnél 180 °C), és mérd ki mérlegen az olajat: {olaj}.'),
      s('Kend be a csirkét ({csirkemell}, nyersen mérve) a kimért olajjal, fokhagymával, oregánóval, citromlével, és süsd a tepsin. ' + CHICK, 22, 'csirkemell'),
      s('Pihentesd letakarva, majd szeleteld fel.', 5, 'csirkemell'),
      s('Öntsd le a bulgurt ({bulgur}) kétszeres térfogatú forrásban lévő vízzel, és fedő alatt hagyd állni. Kész, ha a víz eltűnt; villával lazítsd fel.', 15, 'bulgur'),
      s('Reszeld le az uborkát ({uborka}), csavard ki a levét, és keverd össze a joghurttal ({joghurt}), fokhagymával, kaporral, citromlével.')],
      serve: 'A fehérjét a nyers grammok aránya szerint, a köretet és a tzatzikit kb. 60/40 arányban oszd el.', spice: 'Oregánó, menta, kapor, fokhagyma, citrom.', keep: 'Hűtőben másnapig eláll, a tzatzikit tartsd külön.' },
  ],
  [ // vasárnap
    { active: 8, total: 8, tools: 'serpenyő fedővel, kenyérpirító', steps: [
      s('Szeleteld fel a zöldséget: {paradicsom}.'), s('Pirítsd meg a kenyeret: {kenyér}.', undefined, 'kenyér'),
      s('Mérd ki az olajat ({olaj}), közepes lángon melegítsd fel, és üsd bele a tojásokat ({tojás}). Fedővel a teteje is átsül. Kész, ha a fehérje már nem átlátszó.', 3), s('Kend ki a humuszt ({humusz}), és ültesd rá a tojást. A zöldséget edd mellé.')],
      serve: 'Fejenként 2 tojás; a kenyeret és a humuszt a táblázat szerint mérd ki.', spice: 'Füstölt paprika, bors, citromlé a humuszra.', keep: FRESH },
    { active: 20, total: 30, tools: 'fedős lábas, serpenyő', steps: [
      s('Öblítsd át a rizst ({basmati}), önts rá másfélszeres térfogatú vizet, és forrald fel. Fedd le, és a legkisebb lángon főzd. Kész, ha a víz teljesen eltűnt.', 12, 'basmati'),
      s('Vedd le a tűzről a rizst, és fedő alatt hagyd állni.', 8, 'basmati'),
      s('Itasd szárazra a lazacot ({lazacfilé}, nyersen mérve), és mérd ki az olajat ({olaj}). Közepes lángon, bőrös felével lefelé kezdd sütni. Akkor fordítsd meg, ha a bőre ropogós, és az oldala félig kifehéredett.', 6),
      s('Süsd meg a másik oldalát is. Kész, ha villával lemezekre válik (maghő 63 °C). Vedd ki, facsarj rá citromot, és szórd meg kaporral.', 3),
      s('Ugyanabban a serpenyőben, 2 evőkanál vízzel párold meg a zöldséget: {cukkini}. Előbb a cukkini, a spenót csak az utolsó percre.', 5)],
      serve: 'A lazacot a nyers grammok szerint oszd el, a rizst és a zöldséget kb. 60/40 arányban.', spice: 'Kapor, citromhéj, fokhagyma, bors.', keep: FRESH },
    { active: 7, total: 7, tools: 'tál, villa', steps: [
      s('Törd át villával, és keverd krémesre: {túró}, {joghurt}.'), s('Ízesítsd egy teáskanál pirospaprikával, köménnyel és finomra vágott lilahagymával.'), s('Tálald kenyérrel és zöldséggel: {kenyér}, {paprika}.')],
      serve: 'A körözöttet kb. 60/40 arányban oszd el, a kenyeret mérd ki külön.', spice: 'Pirospaprika, őrölt kömény, bors, metélőhagyma.', keep: 'Zárt dobozban, hűtőben 2 napig eláll; állás után finomabb.', bad: { ...noBread, 'natúr Skyr': 'Skyrrel hígabb, mártogatós lesz. Ha kenhetőt szeretnél, hagyd el a joghurt felét.', 'tejsavófehérje vízzel': 'Fehérjeporból nem lesz körözött: válassz inkább cottage cheese-t vagy Skyrt.' } },
    { active: 20, total: 35, tools: 'lábas, grillserpenyő, tál', mode: 'pan', steps: [
      s('Tedd fel a burgonyát héjában, hideg vízben főni ({főtt burgonya}), és a forrástól számold az időt. Kész, ha a villa könnyen belemegy. Hagyd langyosra hűlni, és karikázd fel.', 20, 'főtt burgonya'),
      s('Mérd ki mérlegen az olajat: {olaj}.'),
      s('Kend be a csirkét ({csirkemell}, nyersen mérve) a kimért olajjal, és dörzsöld be borssal, fokhagymával, pirospaprikával. Erős lángon grillezd, félidőben fordítsd meg. ' + CHICK, 12, 'csirkemell'),
      s('Pihentesd letakarva, majd szeleteld fel.', 4, 'csirkemell'), s('Keverd ki az öntetet: {joghurt}, citromlé, kapor, reszelt fokhagyma.'), s('Tépd tálba a zöldséget ({zöldség}), tedd rá a többit, és locsold meg az öntettel.')],
      serve: 'A fehérjét a nyers grammok aránya szerint, a salátát kb. 60/40 arányban oszd el.', spice: 'Kapor, citrom, bors.', keep: 'Öntet nélkül, hűtve másnapig eláll.' },
  ],
]
export const REHEAT: Record<number, Recipe> = Object.fromEntries(([[1, 'Lazítsd fel a köretet villával, és locsolj rá 2–3 evőkanál vízzel.', 'Friss citromlé, pirospaprika.'], [3, 'Tedd a húst külön, a köretet és a káposztát mellé, és adj hozzá 2–3 evőkanál vizet.', 'Kömény, bors, friss petrezselyem.'], [5, 'Lazítsd fel a szószt 3–4 evőkanál vízzel.', 'Bazsalikom, bors; a sajtot a végén, frissen szórd rá.']] as const).map(([d, t, spice]) => [d, {
  active: 3, total: 8, tools: 'fedős serpenyő vagy mikró', steps: [s('Vedd ki a hűtőből a tegnap eltett dobozt. Ha szokatlan a szaga, vagy tegnap sokáig kint állt, ne edd meg.'), s(t),
    s('Fedő alatt, közepes lángon melegítsd, közben egyszer keverd át. Mikróban 2–3 perc, félidőben átkeverve. Kész, ha a közepe is gőzölgően forró (74 °C).', 5)],
  serve: 'Ha tegnap nem osztottad szét: kb. 60% a férjé, 40% a feleségé.', spice, keep: 'Csak egyszer melegítsd újra, a maradékát ne tedd vissza.' } satisfies Recipe]))

// ---------- cserék ----------
type Mode = NonNullable<Recipe['mode']>
const SIDE: Record<string, Step[]> = {
  'basmati rizs (nyers)': [s('Öblítsd át a rizst ({x}), önts rá másfélszeres térfogatú vizet, és forrald fel. A legkisebb lángon, fedő alatt főzd. Kész, ha a víz eltűnt.', 12), s('Fedő alatt hagyd állni, majd lazítsd fel villával.', 8)],
  'bulgur (nyers)': [s('Öntsd le a bulgurt ({x}) kétszeres térfogatú forrásban lévő vízzel, és fedő alatt hagyd állni. Kész, ha a víz eltűnt.', 15)],
  'kuszkusz (nyers)': [s('Öntsd le a kuszkuszt ({x}) ugyanannyi forrásban lévő vízzel, fedd le, majd villával lazítsd fel.', 5)],
  'tk. tészta (nyers)': [s('Főzd ki a tésztát ({x}) bő, sótlan vízben a csomagoláson írt ideig. Kész, ha a közepe még kicsit harapható.', 9)],
  'burgonya': [s('Vágd 2 cm-es kockákra a burgonyát ({x}), tedd fel hideg vízben, és a forrástól számítva főzd puhára. Kész, ha a villa könnyen belemegy.', 15)],
  'édesburgonya': [s('Vágd 2 cm-es kockákra az édesburgonyát ({x}), tedd fel hideg vízben, és a forrástól számítva főzd. Kész, ha a villa könnyen belemegy, de nem esik szét.', 10)],
  'tk. kenyér': [s('Szeleteld fel és pirítsd meg a kenyeret ({x}). Közvetlenül tálalás előtt készítsd.')],
}
const pan: Record<string, Step[]> = {
  'csirkemell': [s('Csíkozd fel a csirkét ({x}, nyersen mérve), fűszerezd, és a kimért olajon, közepesen erős lángon pirítsd. ' + CHICK, 7)],
  'pulykamell': [s('Csíkozd fel a pulykát ({x}, nyersen mérve), fűszerezd, és a kimért olajon, közepesen erős lángon pirítsd. Gyorsan kiszárad, ne süsd túl. ' + CHICK, 7)],
  'tőkehal/tilápia': [s('Itasd szárazra a halat ({x}, nyersen mérve), fűszerezd borssal, citrommal. A kimért olajon, közepes lángon süsd egyben, félidőben óvatosan fordítsd meg. Kész, ha villával lemezekre válik (maghő 63 °C).', 7)],
  'sovány sertéskaraj': [s('Vágd ujjnyi szeletekre a karajt ({x}, nyersen mérve), fűszerezd, és a kimért olajon süsd, félidőben fordítsd meg. Kész, ha a közepe már csak halvány rózsaszín (maghő 63 °C).', 7), s('Pihentesd letakarva.', 3)],
  'natúr tonhal': [s('Csepegtesd le és öblítsd át a konzerv tonhalat ({x}). Ne süsd, mert kiszárad: a végén forgasd a meleg ételbe, és csak melegítsd át.', 1)],
  'sovány darált marhahús (5%)': [s('Morzsold a darált húst ({x}, nyersen mérve) a forró serpenyőbe a kimért olajra, fűszerezd, és pirítsd. Kész, ha sehol sem rózsaszín (maghő 71 °C).', 8)],
}
const oven: Record<string, Step[]> = {
  ...pan,
  'csirkemell': [s('Kend be a csirkét ({x}, nyersen mérve) olajjal és fűszerekkel, és süsd a tepsin 200 °C-on. ' + CHICK, 22)],
  'pulykamell': [s('Vágd 2 cm-es szeletekre a pulykát ({x}, nyersen mérve), kend be olajjal és fűszerekkel, és süsd a tepsin 200 °C-on. ' + CHICK, 20)],
  'tőkehal/tilápia': [s('Itasd szárazra a halat ({x}, nyersen mérve), tegyél rá citromot és zöldfűszert, és süsd a tepsin 200 °C-on. Kész, ha villával lemezekre válik (maghő 63 °C).', 13)],
  'sovány sertéskaraj': [s('Kend be a karajszeleteket ({x}, nyersen mérve) olajjal és fűszerekkel, és süsd a tepsin 200 °C-on. Kész, ha a közepe már csak halvány rózsaszín (maghő 63 °C).', 15), s('Pihentesd letakarva.', 3)],
  'sovány darált marhahús (5%)': [s('Keverd össze a darált húst ({x}, nyersen mérve) fokhagymával és fűszerekkel, formázz lapos pogácsákat, és süsd a tepsin 200 °C-on. Kész, ha a közepe sem rózsaszín (maghő 71 °C).', 16)],
}
const sauce: Record<string, Step[]> = {
  ...pan,
  'csirkemell': [s('Vágd apró kockára vagy daráld le a csirkét ({x}, nyersen mérve), és erős lángon pirítsd meg. ' + CHICK, 8)],
  'pulykamell': [s('Vágd apró kockára vagy daráld le a pulykát ({x}, nyersen mérve), és erős lángon pirítsd meg. ' + CHICK, 8)],
  'sovány sertéskaraj': [s('Vágd apró kockára a karajt ({x}, nyersen mérve), és erős lángon pirítsd meg. Kész, ha kívül barnul, a közepe már nem nyers; a szószban készre puhul.', 7)],
  'tőkehal/tilápia': [s('Vágd nagy kockákra a halat ({x}, nyersen mérve), és tedd félre: csak a kész szószba kerül, az utolsó 6 percre. Kész, ha lemezekre válik (maghő 63 °C).')],
  'natúr tonhal': [s('Csepegtesd le és öblítsd át a konzerv tonhalat ({x}), és tedd félre: csak a kész szószba keverd, 1 percre.')],
}
const cold: Record<string, Step[]> = Object.fromEntries(Object.entries(pan).map(([k, v]) => [k, k === 'natúr tonhal' ? [s('Nyomkodd ki a tonhalat ({x}), öblítsd át, és szedd darabokra.')] : [...v.map(x => ({ ...x, t: x.t.replace('a kimért olajon, ', 'tapadásmentes serpenyőben, ').replace('A kimért olajon, közepes lángon', 'Tapadásmentes serpenyőben, közepes lángon').replace('a kimért olajon süsd', 'tapadásmentes serpenyőben süsd').replace(' a kimért olajra', '') })), s('Hagyd langyosra hűlni, és úgy tedd a salátára.', 5)]]))
export const ALT: Record<Mode, Record<string, Step[]>> = { pan, oven, sauce, cold }
export const SIDES = SIDE
const isOil = (n: string) => /olaj/.test(n)

/** A {név} hivatkozás sora; pontosan egy találat kell legyen. */
export const findRow = (rows: CookRow[], token: string) => { const hit = rows.filter(r => r.orig === token), x = hit.length ? hit : rows.filter(r => r.orig.startsWith(token)), y = x.length ? x : rows.filter(r => r.orig.includes(token)); return y.length === 1 ? y[0] : undefined }
export type Scope = 'both' | 'ferj' | 'feleseg'
export const amount = (r: CookRow, scope: Scope) => `${scope === 'both' ? r.sum : scope === 'ferj' ? r.h : r.w} ${r.name}`
const fill = (t: string, rows: CookRow[], scope: Scope, x?: CookRow) => t.replace(/\{([^}]+)\}/g, (_, k: string) => {
  const r = k === 'x' ? x : findRow(rows, k); if (!r) throw new Error('Ismeretlen hozzávaló: ' + k)
  return isOil(r.orig) && !isOil(r.name) ? `olaj helyett 2–3 evőkanál víz; a kimért ${amount(r, scope)} a kész ételre kerül` : amount(r, scope)
}).replace(/\(nyers\), nyersen mérve/g, '(nyers)')
/** Kész lépéssor a tényleges mennyiségekkel; a lecserélt hozzávaló lépései helyére a csere elkészítése kerül. */
export function buildSteps(r: Recipe, rows: CookRow[], scope: Scope): Step[] {
  const out: Step[] = [], used = new Set<string>()
  const alt = (row: CookRow) => SIDE[row.name] ?? ALT[r.mode ?? 'pan'][row.name]
  const put = (row: CookRow) => { used.add(row.orig); out.push(...alt(row).map(x => ({ min: x.min, t: fill(x.t, rows, scope, row) }))) }
  const bread = rows.find(x => x.swapped && r.bad?.[x.name] === BREAD)
  if (bread) {
    put(bread); const egg = rows.find(x => /tojás/.test(x.orig)), rest = rows.filter(x => x !== bread)
    out.push(s('Hagyd langyosra hűlni.', 10)); if (egg) out.push(s('Főzd a tojást keményre, majd hámozd meg.', 10))
    return [...out, s(`Vágd apróra, ami darabos, és keverd össze tálban a körettel: ${rest.map(x => amount(x, scope)).join(', ')}.`), s('Ízesítsd citromlével és fűszerekkel.')]
  }
  for (const row of rows) if (row.swapped && alt(row) && !r.steps.some(x => x.of && findRow(rows, x.of) === row)) put(row)
  for (const x of r.steps) {
    const row = x.of ? findRow(rows, x.of) : undefined
    if (row?.swapped && alt(row)) { if (!used.has(row.orig)) put(row) }
    else out.push({ min: x.min, t: fill(x.t, rows, scope) })
  }
  return out
}
/** Megjegyzések a kiválasztott cserékhez. */
export function swapNotes(r: Recipe, rows: CookRow[]): string[] {
  return rows.filter(x => x.swapped).map(x => `${x.orig} helyett ${x.name}. ${r.bad?.[x.name] ?? (/túró|Skyr|cottage/.test(x.orig) ? SWEET[x.name as keyof typeof SWEET] ?? '' : x.name === 'narancs' ? 'Hámozd meg, és csak tálaláskor add hozzá, mert levet ereszt.' : '')}`.trim())
}
