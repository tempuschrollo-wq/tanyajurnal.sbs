/**
 * Konstanta HTTP yang dipakai bersama oleh middleware (Edge) dan server
 * component (Node). Diletakkan di modul netral agar layout tidak perlu
 * mengimpor dari entry `middleware.ts`.
 */

/** Header internal: path aktif yang diteruskan middleware ke layout. */
export const PATHNAME_HEADER = "x-pathname";
