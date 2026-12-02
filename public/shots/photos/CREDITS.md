# Photos

Every photo in this folder, where it came from, and why the site may use it.
`src/sidePhoto.test.ts`, `src/landingPictures.test.ts` and `src/pagePhotos.test.ts` fail if a photo
the site shows has no section here.

## upper-east-side-brownstone.jpg

- **What:** "Brownstone apartment, Manhattan's Upper East Side, New York, New York", a stoop and
  facade with window boxes. No people, signs or house numbers.
- **By:** Carol M. Highsmith.
- **Licence:** Public domain. Highsmith gave her archive to the Library of Congress with no
  restriction on use. No credit is owed. The Library asks for this one, and the page gives it:
  "Photo: Carol M. Highsmith, Library of Congress".
- **Library of Congress:** https://www.loc.gov/item/2011632000/ (Carol M. Highsmith Archive,
  Prints and Photographs Division).
- **Copy used:** Wikimedia Commons' 960-pixel JPEG of the Library's file,
  https://commons.wikimedia.org/wiki/File:Brownstone_apartment,_Manhattan%27s_Upper_East_Side,_New_York,_New_York_LCCN2011632000.tif.
  The file was re-encoded smaller and not otherwise changed. The page mirrors it, lightens it
  and fades it into the page with CSS (`.ob-side-photo` in `src/App.tsx`).
- **Used on:** the sign-up page's side panel (`/start`, `SIDE_PHOTO` in `src/App.tsx`), 2026-11-07;
  and the home page's first screen, behind the rent roll (`PHOTOS.stoop` in `src/Landing.tsx`),
  2026-11-15, with the same credit under it.

## soho-fire-escapes.jpg

- **What:** "Fire escapes on apartment buildings in Soho, New York, New York": cast-iron facades
  with their fire escapes, against a blue sky. No people, signs or house numbers.
- **By:** Carol M. Highsmith.
- **Licence:** Public domain, as above (the Carol M. Highsmith Archive at the Library of Congress,
  given with no restriction on use). The page credits it: "Fire escapes in Soho. Photo: Carol M.
  Highsmith, Library of Congress".
- **Library of Congress:** https://www.loc.gov/item/2011630656/ (Carol M. Highsmith Archive,
  Prints and Photographs Division).
- **Copy used:** Wikimedia Commons' 3,840-pixel JPEG of the Library's file,
  https://commons.wikimedia.org/wiki/File:Fire_escapes_on_apartment_buildings_in_Soho,_New_York,_New_York_LCCN2011630656.tif,
  which Commons marks Public domain. Scaled to 1,400 pixels wide and re-encoded smaller, not
  otherwise changed.
- **Used on:** the home page, beside "Trust accounting that ties out." (`PHOTOS.soho` in
  `src/Landing.tsx`), 2026-11-15.

## The photos added on 2026-12-02

The founder asked for "more images of NYC". Each one below was checked on its Wikimedia Commons
page on 2026-12-02: Author Carol M. Highsmith, licence Public domain, in Commons' categories
PD-Highsmith and "Library of Congress-no known copyright restrictions". Each copy used is Commons'
3,840-pixel JPEG of the Library's TIFF, checked to be a JPEG, scaled down (1,400 pixels wide, or 960
for the tall one), re-encoded as a progressive JPEG with its metadata dropped, and not otherwise
changed. The page crops it with CSS (`.lp-photo` in `src/Site.tsx`). None shows a person or a shop
sign. Each page credits it under the photo: its place, then "Photo: Carol M.
Highsmith, Library of Congress" (`src/photos.ts`, checked by `src/pagePhotos.test.ts`).

## sylvan-terrace-stoops.jpg

- **What:** "Sylvan Terrace row houses in extreme upper Manhattan, New York, New York": two wooden
  row houses with shutters, door hoods and stoops. One door's transom carries a small number.
- **By:** Carol M. Highsmith. **Licence:** Public domain (her Library of Congress gift, no known
  restrictions).
- **Library of Congress:** https://www.loc.gov/item/2011632414/ (highsm.14220).
- **Commons:** https://commons.wikimedia.org/wiki/File:Sylvan_Terrace_row_houses_in_extreme_upper_Manhattan,_New_York,_New_York_LCCN2011632414.tif
- **Copy used:** 960 x 1235.
- **Used on:** /signup, beside the form ("Row houses on Sylvan Terrace, Upper Manhattan.").

## sylvan-terrace-row-houses.jpg

- **What:** "Sylvan Terrace's 1882 row houses in Upper Manhattan, New York, New York": the row
  running down the street.
- **By:** Carol M. Highsmith. **Licence:** Public domain (her Library of Congress gift, no known
  restrictions).
- **Library of Congress:** https://www.loc.gov/item/2011632276/ (highsm.14082).
- **Commons:** https://commons.wikimedia.org/wiki/File:Sylvan_Terrace%27s_1882_row_houses_in_Upper_Manhattan,_New_York,_New_York_LCCN2011632276.tif
- **Copy used:** 1400 x 1094.
- **Used on:** /solutions/delinquency, under the opening ("Sylvan Terrace’s 1882 row houses, Upper
  Manhattan.").

## fire-escapes-on-a-brownstone.jpg

- **What:** "Fire escapes on brownstone, New York, New York": iron fire escapes on the brick front
  of an apartment building (taken 2007-09-16).
- **By:** Carol M. Highsmith. **Licence:** Public domain (her Library of Congress gift, no known
  restrictions).
- **Library of Congress:** https://www.loc.gov/item/2010630314/ (highsm.04323).
- **Commons:** https://commons.wikimedia.org/wiki/File:Fire_escapes_on_brownstone,_New_York,_New_York_LCCN2010630314.tif
- **Copy used:** 1400 x 1010.
- **Used on:** /features, under the opening ("Fire escapes in New York.").

## upper-east-side-doorway.jpg

- **What:** "Doorway on Manhattan's Upper East Side, New York, New York": a carved stone entrance
  with wooden doors, flower boxes and steps.
- **By:** Carol M. Highsmith. **Licence:** Public domain (her Library of Congress gift, no known
  restrictions).
- **Library of Congress:** https://www.loc.gov/item/2011632263/ (highsm.14069).
- **Commons:** https://commons.wikimedia.org/wiki/File:Doorway_on_Manhattan%27s_Upper_East_Side,_New_York,_New_York_LCCN2011632263.tif
- **Copy used:** 1400 x 1094.
- **Used on:** /pricing, under the opening ("A doorway on the Upper East Side.").

## brooklyn-from-the-water.jpg

- **What:** "View of Brooklyn, New York": brick apartment buildings and towers on the waterfront,
  seen across the water.
- **By:** Carol M. Highsmith. **Licence:** Public domain (her Library of Congress gift, no known
  restrictions).
- **Library of Congress:** https://www.loc.gov/item/2011632050/ (highsm.13856).
- **Commons:** https://commons.wikimedia.org/wiki/File:View_of_Brooklyn,_New_York_LCCN2011632050.tif
- **Copy used:** 1400 x 1090.
- **Used on:** /solutions/owner-reporting, under the opening ("Brooklyn, from across the water.").

## brooklyn-stone-house.jpg

- **What:** "Stone house in Brooklyn, New York, New York": a fieldstone house behind a low stone
  wall with an iron gate.
- **By:** Carol M. Highsmith. **Licence:** Public domain (her Library of Congress gift, no known
  restrictions).
- **Library of Congress:** https://www.loc.gov/item/2011632095/ (highsm.13901).
- **Commons:** https://commons.wikimedia.org/wiki/File:Stone_house_in_Brooklyn,_New_York,_New_York_LCCN2011632095.tif
- **Copy used:** 1400 x 1097.
- **Used on:** /solutions/leasing, under the opening ("A stone house in Brooklyn.").
