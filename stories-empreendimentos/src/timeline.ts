// Linha do tempo sincronizada com a trilha (122 BPM).
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const BEAT = 60 / 122; // segundos por batida
// A trilha começa 1 compasso adiante do original, encurtando a abertura.
const PHOTOS_START_S = 5.164; // entrada da batida cheia da trilha

// Ordem de exibição (número do arquivo predio-XX). A 2 fecha o passeio.
const ORDER = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 2];

export const PHOTOS = ORDER.map(
  (n) => `fotos/predio-${String(n).padStart(2, "0")}.jpg`,
);

// Fotos paisagem recebem panorâmica horizontal dentro do quadro.
const LANDSCAPE_FILES = [1, 12, 22];
export const LANDSCAPE = new Set(
  ORDER.flatMap((n, i) => (LANDSCAPE_FILES.includes(n) ? [i] : [])),
);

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
export const FINAL_HIT = Math.round(39.233 * FPS);
export const DURATION = Math.round(40.5 * FPS);
