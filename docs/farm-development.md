# Farm development boundaries

## Current scope
Build and verify animation, controls, tutorials, recruitment and missions first.
Accounts and database persistence come later. Current sessions restart on reload.

## Ownership
- Each farm instance owns construction, level, products, recruited Sakajin,
  sales totals, missions and tutorial progress. Never copy these when opening
  another farm, including a new farm of the same type.
- The player owns the shared wardrobe collection. Farm RESET preserves it.
- Whether currency can move between farms remains undecided. Keep balances
  separate for now; do not implement automatic transfers.

## Shared behavior
Use shared SVG loading (`setActionArt` / `renderButtonArt`) and common recruitment
prices and limits. Keep scene geometry and product-specific animation local.
Scope DOM queries to the intended farm; cloned boards must not match Apple-only
selectors. Tutorial dialogue capture must not consume construction clicks.
Avoid a large rewrite during visual production. Extract shared behavior when
another farm needs it, rather than duplicating entire controllers.

## Local preview
Run `python3 -m http.server 8765 --bind 127.0.0.1` from the game folder.
Open http://127.0.0.1:8765/ rather than double-clicking index.html.
Editable SVG scenes and inline UI use fetch and cannot load through file URLs.

## Regression checklist
- Normal tutorial: opening, exactly ten build taps, first production and sale.
- Recruitment remains hidden before the first sale in both farms.
- Switch farms and return: products and Sakajin remain isolated.
- RESET affects only the current farm; shared wardrobe remains available.
- Check controls while dialogue is typing and in mobile dimensions.
- Inspect failed asset requests and console errors before declaring a fix.

## Known unfinished work
Milk Lv.2/3 currently display preview artwork; their full production and level-up
behavior still need implementation. Multi-instance farm creation is not built yet.
