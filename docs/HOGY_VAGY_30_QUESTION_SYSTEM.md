# Hogy vagy? — 30 kérdés / 6 véletlenszerű kérdés

**Frissítve:** 2026-11-21 · **Repo:** `880rzz/newvibe`

## Cél

A For Every Path önkéntes, felnőtteknek szóló önreflexiós belépési pontja. Egy kitöltésben **30 kérdésből véletlenszerűen kiválasztott 6 különböző kérdés** jelenik meg. A rendszer nem vizsgál mentális állapotot, nem diagnosztizál, nem állít fel személyiségtípust, és a válaszok alapján nem állít valakiről ADHD- vagy vallási jellemzőt. Az eredmény csak beszélgetést és olvasást támogató gondolatindító. Nem tartalmaz vásárlási ajánlót.

## Technikai forrás és adaptáció

A `880rzz/helloitsme` projekt `assets/js/app.js` fájljából a **kriptográfiai véletlenszám-generálás és a torzításmentes elutasításos mintavétel / Fisher–Yates keverés** elvét alkalmazzuk. Ott önismereti kártyák és 76 lap szerepelnek; a For Every Path **nem** veszi át a kártyajelentéseket, kelta motívumokat, spirituális következtetéseket, a gyakoriságalapú súlyozást vagy a tárolt húzási előzményeket. Az eredmény szerkezete a külön-külön értelmezett elemek, a közöttük látszó összefüggés és egy választható következő lépés elvét követi. A működéshez nincs külső AI és nincs adatküldés.

**Forráskód:** `checkin-bank.js` — 30 párhuzamos ID (`q01`–`q30`), EN/HU/DE/FR kérdések és válaszok, `drawSix(locale, cryptoSource)`. Az eredeti hat kérdés változatlan témákkal megmaradt, 24 új, hétköznapi, nyugodt kérdés egészíti ki. Az `app.js` csak a négy nem klinikai, gondolatindító eredménycsaládot, a megjelenítést és a navigációt kezeli.

## Futási szerződés

1. A kérdőív indításakor az adott nyelv 30 kérdéséből `crypto.getRandomValues` segítségével **visszatevés nélkül** hatot választunk. Egy kitöltésben nincs ismétlés.
2. A haladás `1/6`–`6/6`. A „vissza” az aktuális hatoson belül léptet, és helyesen visszavonja a korábbi választ.
3. A „Másik hat kérdés” közvetlenül **új hat kérdést sorsol**. Az új sorozat véletlenszerűen átfedhet a korábbival; két külön kitöltés között nincs mesterséges kizárás.
4. Nyelvváltás esetén az esetlegesen megkezdett hatost újrageneráljuk az új nyelven, és töröljük az addig megadott válaszokat. A nyelvváltás nem hagy két nyelvet keveredve.
5. **Válaszok és eredmények nincsenek mentve** localStorage-ba, cookie-ba, naplóba, szerverre vagy analitikába. Csak a nyelvválasztás maradhat helyben, az általános oldalműködés részeként.
6. Eredmény csak a hatodik válasz után jelenik meg, a ténylegesen választott válaszok témáiból. A gyakori, illetve döntetlennél együtt megjelenő témákat megnevezi; a lenyitható rész mind a hat tényleges választ és a hozzá tartozó gondolatot mutatja. A négyfajta eredmény nem validált mérőeszköz; statisztikai megbízhatóság nem állítható.

## Új kérdések, fordítások karbantartása

- A `checkin-bank.js` minden kérdéséhez **azonos ID** tartozik négy nyelven. Ne legyen nyelvenként eltérő sorszám, kérdésszám vagy változó sorrend.
- Mindegyik kérdésnek **pontosan négy, világosan megfogalmazott** válasza legyen. A négy válasz sorrendje az eredmények négy puha értelmezési irányához kötődik; ne rendezd át nyelvenként önkényesen. A név szerint felsorolt kivételeket az app.js choiceThemes táblája kezeli a válasz jelentése, nem helye alapján.
- Ne írj diagnosztikus, gyógyhatást vagy veszélyhelyzetben önsegítést ígérő kérdést. Ne következtess politikai, vallási vagy egészségi adatokra a válaszokból.
- Változtatás után futtasd a `node scripts/checkin-smoke.cjs`, `node --check checkin-bank.js`, `node --check app.js`, `node scripts/locale-smoke.cjs` ellenőrzéseket és a teljes GitHub Actions CI-t.
- A teljes PDF-kéziratok továbbra **nem tölthetők** a publikus repóba. A GitHub Actions fájltípus- és ZIP-tartalom ellenőrzése megmarad.

## Felhasználói élmény és további QA

A belépési pont valamennyi nyelvi kezdőlapról és katalógusból elérhető. A quiz az EN alapoldalon négy nyelven működik. Követelmény: valódi böngészős teszt 320, 390, 768, 1024 és 1440 px szélességen; billentyűzettel, fókuszkezeléssel, screen readerrel és nyelvváltás közben is. A zöld CI **nem helyettesíti** a böngészős vizuális ellenőrzést.

**Kiadási feltétel:** zöld CI, PR-merge, sikeres Pages deploy és lehetőség szerint konkrét éles URL-ellenőrzés. A helloitsme repo módosítása nem része ennek a fejlesztésnek.

## Réteges visszajelzés

Az értelmezés a Hello It’s Me szerkezetét követi: az adott válasz jelentését a kérdés szerepe adja (szükséglet, akadály, első reakció vagy kapaszkodó), és az összkép egymás mellett olvassa a különböző szerepű válaszokat. Az összegzés két konkrét választ mutat, vagy szövegesen összekapcsol egy olyan mintát, amelynek minden állításához ténylegesen kiválasztott válasz tartozik. A gyakoriság nem diagnózis vagy személyiségpontszám. A hat külön sor kérdésspecifikus gondolatindítót ad, a gyakoribb kapcsolódásokhoz konkrét válaszjegyzetekkel. Az egyetlen felkínált lépés választható. A megoldásnak nincs API-ja, AI-hívása, naplója, mentése vagy kereskedelmi ajánlata; a Hello It’s Me kártyajelentései és spirituális elemei nem kerülnek át.
