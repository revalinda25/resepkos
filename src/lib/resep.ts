export const KATEGORI = ["Nasi", "Mie", "Telur", "Sayur", "Camilan"] as const;
export type Kategori = (typeof KATEGORI)[number];
export type Status = "Aktif" | "Menunggu";

export type Resep = {
  id: number;
  judul: string;
  kategori: Kategori;
  harga: number;
  waktu: number;
  oleh: string;
  status: Status;
  bahan: string[];
  langkah: string[];
};

export type ItemBelanja = { nama: string; selesai: boolean };

export type Data = { resep: Resep[]; favorit: number[]; belanja: ItemBelanja[] };

export const BUDGET_MIN = 4000;
export const BUDGET_MAKS = 15000;

export const EMOJI: Record<Kategori, string> = {
  Nasi: "🍚",
  Mie: "🍜",
  Telur: "🍳",
  Sayur: "🥬",
  Camilan: "🍟",
};

export const DATA_AWAL: Data = {
  resep: [
    { id: 1, judul: "Nasi Goreng Kampung", kategori: "Nasi", harga: 8000, waktu: 15, oleh: "Andi", status: "Aktif", bahan: ["Nasi sisa 1 piring", "Telur 1 butir", "Bawang putih 2 siung", "Kecap manis", "Cabai 3 buah"], langkah: ["Tumis bawang putih dan cabai.", "Masukkan telur, orak-arik.", "Tambahkan nasi dan kecap, aduk rata.", "Sajikan hangat."] },
    { id: 2, judul: "Mie Rebus Telur Sayur", kategori: "Mie", harga: 7000, waktu: 10, oleh: "Citra", status: "Aktif", bahan: ["Mie instan 1 bungkus", "Telur 1 butir", "Sawi 1 genggam", "Bawang goreng"], langkah: ["Rebus air, masukkan mie.", "Tambahkan sawi dan telur.", "Angkat, taburi bawang goreng."] },
    { id: 3, judul: "Telur Dadar Padat Isi", kategori: "Telur", harga: 5000, waktu: 10, oleh: "Budi", status: "Aktif", bahan: ["Telur 2 butir", "Wortel parut", "Daun bawang", "Garam, merica"], langkah: ["Kocok telur dengan semua bahan.", "Goreng dengan api kecil hingga matang.", "Balik sekali, angkat."] },
    { id: 4, judul: "Tumis Kangkung Bawang", kategori: "Sayur", harga: 4000, waktu: 8, oleh: "Dewi", status: "Aktif", bahan: ["Kangkung 1 ikat", "Bawang putih 3 siung", "Saus tiram 1 sdm", "Cabai"], langkah: ["Tumis bawang putih dan cabai.", "Masukkan kangkung dan saus tiram.", "Aduk 2 menit, angkat."] },
    { id: 5, judul: "Pisang Goreng Crispy", kategori: "Camilan", harga: 6000, waktu: 20, oleh: "Eka", status: "Aktif", bahan: ["Pisang 3 buah", "Tepung terigu 5 sdm", "Tepung maizena 1 sdm", "Air secukupnya"], langkah: ["Campur tepung dan air jadi adonan.", "Celup pisang.", "Goreng hingga keemasan."] },
    { id: 6, judul: "Nasi Telur Kecap Mentega", kategori: "Nasi", harga: 9000, waktu: 10, oleh: "Fajar", status: "Aktif", bahan: ["Nasi 1 piring", "Telur 1 butir", "Mentega 1 sdm", "Kecap manis"], langkah: ["Goreng telur dengan mentega.", "Letakkan di atas nasi.", "Siram kecap manis."] },
    { id: 7, judul: "Bakwan Sayur Renyah", kategori: "Camilan", harga: 5000, waktu: 20, oleh: "Gita", status: "Menunggu", bahan: ["Kol 1 genggam", "Wortel", "Tepung terigu", "Daun bawang"], langkah: ["Campur semua bahan.", "Goreng sesendok demi sesendok."] },
  ],
  favorit: [2],
  belanja: [],
};

export const rupiah = (x: number) => "Rp" + x.toLocaleString("id-ID");

export const resepAktif = (d: Data) => d.resep.filter((x) => x.status === "Aktif");

/** Resep yang tayang, sesuai kategori, tidak melebihi budget, dan cocok dengan kata kunci (judul atau bahan). */
export function saringResep(d: Data, f: { kategori: string; maks: number; cari: string }) {
  const q = f.cari.trim().toLowerCase();
  return resepAktif(d).filter(
    (x) =>
      (f.kategori === "Semua" || x.kategori === f.kategori) &&
      x.harga <= f.maks &&
      (x.judul + x.bahan.join()).toLowerCase().includes(q),
  );
}

export function toggleFavorit(d: Data, id: number): Data {
  return {
    ...d,
    favorit: d.favorit.includes(id) ? d.favorit.filter((x) => x !== id) : [...d.favorit, id],
  };
}

/** Menambahkan bahan sebuah resep ke daftar belanja tanpa menggandakan bahan yang sudah ada. */
export function tambahKeBelanja(d: Data, id: number): Data {
  const r = d.resep.find((x) => x.id === id);
  if (!r) return d;
  const belanja = [...d.belanja];
  for (const b of r.bahan) {
    if (!belanja.some((x) => x.nama === b)) belanja.push({ nama: b, selesai: false });
  }
  return { ...d, belanja };
}

/** Setuju: resep jadi tayang. Tolak: resep dihapus. */
export function kurasiResep(d: Data, id: number, setuju: boolean): Data {
  return setuju
    ? { ...d, resep: d.resep.map((x) => (x.id === id ? { ...x, status: "Aktif" as const } : x)) }
    : hapusResep(d, id);
}

export function hapusResep(d: Data, id: number): Data {
  return {
    ...d,
    resep: d.resep.filter((x) => x.id !== id),
    favorit: d.favorit.filter((x) => x !== id),
  };
}

/** Resep kiriman mahasiswa selalu masuk sebagai "Menunggu" sampai disetujui kurator. */
export function kirimResep(d: Data, baru: Omit<Resep, "status">): Data {
  return { ...d, resep: [...d.resep, { ...baru, status: "Menunggu" }] };
}

export function rataBiaya(d: Data) {
  const a = resepAktif(d);
  return a.length ? Math.round(a.reduce((s, x) => s + x.harga, 0) / a.length) : 0;
}
