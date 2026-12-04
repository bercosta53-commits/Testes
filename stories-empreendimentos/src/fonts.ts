import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fontes variáveis (Google Fonts), servidas localmente da pasta public/fonts.
export const serif = "Cinzel";
export const sans = "Montserrat";

loadFont({
  family: serif,
  url: staticFile("fonts/cinzel.woff2"),
  weight: "400 900",
});

loadFont({
  family: sans,
  url: staticFile("fonts/montserrat.woff2"),
  weight: "100 900",
});
