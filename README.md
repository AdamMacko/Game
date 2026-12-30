# Kar

Párty hra pre 3 až 10 ľudí: buď jeden mobil koluje, alebo každý hrá na svojom. Čisté HTML, CSS a JavaScript, bez inštalácie a buildu.

## Spustenie

Otvor `index.html` v prehliadači. Vo VS Code je pohodlnejšie rozšírenie Live Server: pravý klik na `index.html`, potom Open with Live Server.

## Hra cez mobily (QR kód)

Hostiteľ ťukne na **Hrať cez mobily**, ukáže sa mu QR kód a päťznakový kód miestnosti. Ostatní naskenujú QR alebo na úvodnej obrazovke zvolia **Pripojiť sa kódom**. Každý potom vyberá kartu, hlasuje a udáva na svojom mobile. Hostiteľ posúva hru ďalej: udalosti, zradca, pohrebná reč, uzavretie hlasovania.

- Funguje to až keď je hra **na webe** (napr. GitHub Pages, Netlify). Otvorená zo súboru v počítači QR nefunguje.
- Mobily sa spoja priamo cez WebRTC pomocou knižnice PeerJS a jej bezplatného verejného servera. Knižnice sa načítajú z CDN, až keď ich treba, takže hra na jednom mobile ide aj offline.
- **Mobilné dáta potrebujú TURN server.** Na rovnakej Wi‑Fi to ide aj bez neho. Zadarmo ho dá [Metered](https://dashboard.metered.ca): na Verceli v Settings → Environment Variables nastav `METERED_APP` (názov aplikácie, časť adresy pred `.metered.live`) a `METERED_KEY` (API kľúč), potom znova nasaď. Hre ich odovzdá funkcia `api/turn.js`, takže kľúč nie je vo verejnom kóde.
- Celá hra beží na hostiteľovom mobile. Keď ho zavrie, na úvodnej obrazovke dá **Pokračovať** a ostatní sa pripoja sami.
- Kto vypadne, po návrate sa vráti na svoje miesto. Hostiteľ môže zahrať za chýbajúcich alebo uzavrieť hlasovanie bez nich.

## Súbory

- `index.html`: štýly a kostra stránky
- `cards.js`: karty, `CARDS_B` sú čierne, `CARDS_W` biele
- `game.js`: pravidlá, obrazovky a ovládanie

## Kde čo zmeniť

- **Karty:** `cards.js`. Čierna karta musí mať presne raz `______` (šesť podčiarkovníkov). Prvých 90 bielych nechaj v poradí kvôli starým uloženým hrám.
- **Tajné úlohy, kliatby, udalosti, boti:** `T`, `CURSES`, `EV` a `BOTS` na začiatku `game.js`
- **Bodovanie a životy:** funkcia `settle` v `game.js`
- **Obrazovky:** objekt `V`, jedna funkcia na fázu hry
- **Tlačidlá:** objekt `A`, názov zodpovedá atribútu `data-a`
- **Hra cez mobily:** sekcia „Hra cez mobily“ v `game.js`. `NA` sú akcie, ktoré vykonáva hostiteľ, `NV` obrazovky, `view(i)` určuje, čo hráč `i` smie vidieť.

Stav hry je v objekte `S`, aktuálna fáza v `S.ph`. Ukladá sa do localStorage pod kľúčmi `kar-hra-1*`.
