import { describe, expect, it } from "vitest";

import { DATA_AWAL, kirimResep, kurasiResep, saringResep, tambahKeBelanja } from "@/lib/resep";

describe("aturan ResepKos", () => {
  it("hanya menampilkan resep tayang yang tidak melebihi budget", () => {
    const hasil = saringResep(DATA_AWAL, { kategori: "Semua", maks: 5000, cari: "" });
    expect(hasil.map((x) => x.judul)).toEqual(["Telur Dadar Padat Isi", "Tumis Kangkung Bawang"]);
  });

  it("mencari berdasarkan bahan dan kategori", () => {
    const hasil = saringResep(DATA_AWAL, { kategori: "Nasi", maks: 15000, cari: "mentega" });
    expect(hasil.map((x) => x.id)).toEqual([6]);
  });

  it("resep kiriman menunggu kurasi, tayang setelah disetujui, hilang bila ditolak", () => {
    const d = kirimResep(DATA_AWAL, { id: 99, judul: "Tempe Goreng", kategori: "Camilan", harga: 3000, waktu: 10, oleh: "Andi", bahan: ["Tempe"], langkah: ["Goreng."] });
    const semua = { kategori: "Semua", maks: 15000, cari: "tempe" };
    expect(saringResep(d, semua)).toHaveLength(0);
    expect(saringResep(kurasiResep(d, 99, true), semua)).toHaveLength(1);
    expect(kurasiResep(d, 99, false).resep.some((x) => x.id === 99)).toBe(false);
  });

  it("tidak menggandakan bahan di daftar belanja", () => {
    const d = tambahKeBelanja(tambahKeBelanja(DATA_AWAL, 1), 1);
    expect(d.belanja).toHaveLength(5);
    // Kecap manis sudah ada dari resep 1
    expect(tambahKeBelanja(d, 6).belanja).toHaveLength(7);
  });
});
