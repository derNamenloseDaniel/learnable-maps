# Names of places like on the map of GeoGuessr

Makes `learn/labels/<file of the map>.js` for `PlaceNames` in `towns.js`. `WORK=<work dir> python -X utf8 1_need.py`, then 2, 3, 4. The work dir holds `site/` (this repository), `gn_dl/c500/cities500.txt` (GeoNames, CC BY 4.0) and an empty `work/`.

1. All names on our maps
2. Their entries in GeoNames
3. English and local names from Wikidata (CC0), asked by the GeoNames id
4. Each place matched by its position, one file per map. `english.py`: names that differ in English; `towns.js` has the same list

The rules were read off the English Google Maps: Japan without 市, China with it, India in the letters of the state (Odisha and most of the northeast only in English), Hong Kong and names of countries and states only in English.
