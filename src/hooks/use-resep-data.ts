import { useCallback, useEffect, useRef, useState } from "react";

import { DATA_AWAL, type Data } from "@/lib/resep";

const KUNCI = "resepkos-data";

/** Data contoh yang tersimpan di perangkat pengguna. */
export function useResepData() {
  const [data, setData] = useState<Data>(DATA_AWAL);
  const ref = useRef<Data>(DATA_AWAL);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KUNCI);
      if (raw) {
        const d = JSON.parse(raw) as Data;
        if (Array.isArray(d.resep) && Array.isArray(d.favorit) && Array.isArray(d.belanja)) {
          ref.current = d;
          setData(d);
        }
      }
    } catch {
      // data tersimpan rusak: pakai data contoh
    }
  }, []);

  const ubah = useCallback((fn: (d: Data) => Data) => {
    const next = fn(ref.current);
    ref.current = next;
    setData(next);
    try {
      window.localStorage.setItem(KUNCI, JSON.stringify(next));
    } catch {
      // penyimpanan penuh atau diblokir
    }
  }, []);

  return [data, ubah] as const;
}
