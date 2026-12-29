/** Lagu latar: "" (tanpa), "upload" (MP3 tersimpan di server), atau tautan YouTube. */
export const MAX_SONG = 12_000_000;
export const MAX_SONG_SECONDS = 5 * 60;
/** Hosting menolak kiriman di atas 4,5 MB, jadi lagu diunggah per potongan. */
export const SONG_PART = 3_000_000;

export function youtubeId(url: string) {
  return /^https:\/\/(?:(?:www\.|m\.|music\.)?youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#/][^\s]*)?$/.exec(url)?.[1] ?? "";
}

/** MP3 diawali tag ID3 atau penanda frame. */
export const isMp3 = (b: Uint8Array) => (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);
