/** Penyimpanan katalog paket, HANYA untuk server. Baris id=3 pada tabel yang sama dengan Halal Trip. */
import { readRow, writeRow } from "@/lib/halal-trip-store";
import { DEFAULT_PACKAGES, PRICE_LIST, cleanPackages, type Package } from "@/lib/paket";

export async function getPackages(): Promise<Package[]> {
  const row = await readRow(3);
  // Simpanan dari price list lama tidak dipakai lagi.
  return row?.list === PRICE_LIST ? cleanPackages(row.packages) : DEFAULT_PACKAGES;
}
export const savePackages = (packages: Package[]) => writeRow(3, { list: PRICE_LIST, packages });
