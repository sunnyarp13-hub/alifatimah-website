import { Allura, Bodoni_Moda, Cinzel, Cormorant_Garamond, DM_Serif_Display, Fraunces, Great_Vibes, Italiana, Marcellus, Parisienne, Pinyon_Script, Playfair_Display, Sacramento } from "next/font/google";

// preload: false supaya tamu hanya mengunduh huruf dari tema yang dipakai.
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-cormorant-asli", preload: false });
const allura = Allura({ subsets: ["latin"], weight: "400", variable: "--f-allura", preload: false });
const bodoni = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-bodoni", preload: false });
const cinzel = Cinzel({ subsets: ["latin"], variable: "--f-cinzel", preload: false });
const dmserif = DM_Serif_Display({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-dmserif", preload: false });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--f-fraunces", preload: false });
const greatvibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--f-greatvibes", preload: false });
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--f-italiana", preload: false });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--f-marcellus", preload: false });
const parisienne = Parisienne({ subsets: ["latin"], weight: "400", variable: "--f-parisienne", preload: false });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--f-pinyon", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-playfair", preload: false });
const sacramento = Sacramento({ subsets: ["latin"], weight: "400", variable: "--f-sacramento", preload: false });

export const lookFonts = [cormorant, allura, bodoni, cinzel, dmserif, fraunces, greatvibes, italiana, marcellus, parisienne, pinyon, playfair, sacramento].map((f) => f.variable).join(" ");
