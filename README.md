# Outpost Blackridge website

A plain HTML, CSS and JavaScript site. There is nothing to build: GitHub Pages serves the files as they are.

| File | What it is |
|---|---|
| `index.html` | The page |
| `css/site.css` | All styles. The colours are at the top |
| `js/site.config.js` | **Links for the store, early access, Discord, YouTube, X and accounts** |
| `js/site.js` | Menus, the three skins and their slider, the raid and the graphics switch |
| `img/` | Pictures |
| `404.html` | Shown for addresses that don't exist |

## Opening the buttons

Preorder, early access, Discord, YouTube, X and Account show a short "not open yet" note. Paste a link into `js/site.config.js` and every button for it leads there instead.

## Before preorders open

- The three Deluxe skins (Gold, Furnace Demon, Undertaker) and the artwork on their carbines are design mockups. They are not in the game yet.
- The extra bag space of the Deluxe Edition is not in the game yet either. The game has 60 cells for everybody. The 20 extra cells on the site are a suggestion. If you decide on another number, change it in `index.html`: in the bag section (the text, the `aria-label`, the numbers above the extra slots and the slots themselves) and in the list below it. The extra slots are a grid of their own, `.cells.plus` in `css/site.css`: two rows of ten.
- The in-game title and the digital soundtrack don't exist yet either.
- The Founding Crew Edition ($300 USD, 15 copies): the gold AK-47 charm, the carved names and the Easter eggs are not in the game yet. Its picture shows the Undertaker skin with the charm on the gun, and is a design mockup. Buyers need a way to send you their name, and you need the right to refuse one.
- How many copies are left is worked out from `SITE_STOCK` in `js/site.config.js`. Only count copies that are really sold or reserved: showing fewer than there are is misleading advertising. The page doesn't count by itself, so change `taken` after every sale. On 28 December 2026 it says 4, because 4 copies are held for people who asked for one. Set the store's limit to 11 while they are held, and lower `taken` if somebody backs out.
- AK-47 is a real product name. Check the trademark before you sell with it, or call it "gold rifle charm".
- Put the release date or window in the first answer under "Questions" in `index.html`, and take "Design mockups" out of the Deluxe section once the skins are real.
- Australia: advertising for a game that isn't classified yet has to say "Check the Classification". It is in the footer. Read the current rules on classification.gov.au before you sell anything.
- Prices are written in `index.html` and in the notes in `js/site.js`. They are in US dollars: 49.99 and 69.99 Australian dollars at the Reserve Bank of Australia rate of 24 December 2026 (0.6519) are 32.59 and 45.63, set to 32.99 and 45.99.

## Screenshots

The pictures under "Straight from the game" are `img/shot-*.webp`, each with a smaller copy ending in `-s`. They are real captures from development builds, only cropped. To add one, copy a line in that list in `index.html`.

## If the address changes

The full address of the site is written in `index.html` (`og:url` and `og:image`, near the top) and in the link in `404.html`. Change all three if the site moves.

## Look at it on your own PC

Open `index.html` in a browser.
