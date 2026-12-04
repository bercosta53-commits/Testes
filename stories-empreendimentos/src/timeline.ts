// Linha do tempo sincronizada com a trilha (122 BPM).
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const BEAT = 60 / 122; // segundos por batida
const PHOTOS_START_S = 7.131; // entrada da batida cheia da trilha

export const PHOTOS = Array.from(
  { length: 22 },
  (_, i) => `fotos/predio-${String(i + 1).padStart(2, "0")}.jpg`,
);

// Fotos paisagem recebem panorâmica horizontal dentro do quadro.
export const LANDSCAPE = new Set([0, 11, 21]);

// Duração de cada foto em batidas: a primeira com 2, depois alterna 4 e 2.
const beatsPerPhoto = PHOTOS.map((_, i) =>
  i === 0 ? 2 : i % 2 === 1 ? 4 : 2,
);

// Instantes de corte (em frames) de cada foto e do logo final.
export const CUTS: number[] = (() => {
  const cuts: number[] = [];
  let t = PHOTOS_START_S;
  for (const b of beatsPerPhoto) {
    cuts.push(Math.round(t * FPS));
    t += b * BEAT;
  }
  cuts.push(Math.round(t * FPS)); // início do logo
  return cuts;
})();

export const PHOTOS_START = CUTS[0];
export const LOGO_START = CUTS[CUTS.length - 1];
export const FINAL_HIT = Math.round(41.2 * FPS);
export const DURATION = Math.round(42.5 * FPS);
