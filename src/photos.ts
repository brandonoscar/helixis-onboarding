// ─────────────────────────────────────────────────────────────────────
// New York photographs on the secondary pages (founder, 2026-12-02: "we also
// need to add more images of NYC").
//
// Each is by Carol M. Highsmith, from her archive at the Library of Congress,
// which she gave with no restriction on use (public domain). Each file's
// Wikimedia Commons page, Library of Congress record and the pages that show
// it are in public/shots/photos/CREDITS.md; pagePhotos.test.ts checks that
// every photo here has its section there, is a JPEG of the size declared
// below, stays under 400 KB, and shows on its page with its words and credit.
//
// No photo shows a person or a shop sign.
// ─────────────────────────────────────────────────────────────────────

/** The credit the Library of Congress asks for, after the place. */
export const HIGHSMITH = "Photo: Carol M. Highsmith, Library of Congress";

export type PagePhoto = {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  /** What the photo shows, for a screen reader. */
  readonly alt: string;
  /** Where it is, said under it before the credit. */
  readonly place: string;
  /** Where the photo sits in its frame when the frame crops it. */
  readonly focus?: string;
};

/** The words under a photo: its place, then the credit. */
export const creditFor = (p: PagePhoto) => `${p.place} ${HIGHSMITH}`;

/** Each page's photo, by the page's path. */
export const PAGE_PHOTOS = {
  "/signup": {
    src: "/shots/photos/sylvan-terrace-stoops.jpg",
    width: 960,
    height: 1235,
    alt: "Two wooden row houses with dark green shutters, bracketed door hoods and stoops with turned railings.",
    place: "Row houses on Sylvan Terrace, Upper Manhattan.",
  },
  "/features": {
    src: "/shots/photos/fire-escapes-on-a-brownstone.jpg",
    width: 1400,
    height: 1010,
    alt: "Iron fire escapes with curved railings climbing the brick front of an apartment building.",
    place: "Fire escapes in New York.",
    focus: "50% 40%",
  },
  "/pricing": {
    src: "/shots/photos/upper-east-side-doorway.jpg",
    width: 1400,
    height: 1094,
    alt: "A carved stone doorway with wooden doors, flower boxes under its windows and steps up from the street.",
    place: "A doorway on the Upper East Side.",
    focus: "50% 60%",
  },
  "/solutions/owner-reporting": {
    src: "/shots/photos/brooklyn-from-the-water.jpg",
    width: 1400,
    height: 1090,
    alt: "Brick apartment buildings and towers on the Brooklyn waterfront, seen across the water.",
    place: "Brooklyn, from across the water.",
    focus: "50% 55%",
  },
  "/solutions/leasing": {
    src: "/shots/photos/brooklyn-stone-house.jpg",
    width: 1400,
    height: 1097,
    alt: "A house built of fieldstone behind a low stone wall with an iron gate, on a Brooklyn street.",
    place: "A stone house in Brooklyn.",
    focus: "50% 45%",
  },
  "/solutions/delinquency": {
    src: "/shots/photos/sylvan-terrace-row-houses.jpg",
    width: 1400,
    height: 1094,
    alt: "A row of 1882 wooden row houses with shutters and stoops, running down a narrow street.",
    place: "Sylvan Terrace’s 1882 row houses, Upper Manhattan.",
    focus: "50% 50%",
  },
} as const satisfies Record<string, PagePhoto>;
