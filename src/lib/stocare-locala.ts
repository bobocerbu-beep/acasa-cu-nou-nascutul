'use client';

/**
 * Stocare exclusiv locală (localStorage), pe dispozitivul utilizatorului.
 * Toate cheile au prefixul „acasa:”, ca să poată fi șterse complet dintr-o singură acțiune.
 * Nimic nu este trimis către server.
 */
import { useCallback, useEffect, useState } from 'react';

export const PREFIX = 'acasa:';

export function citeste<T>(cheie: string, implicit: T): T {
  try {
    const v = window.localStorage.getItem(PREFIX + cheie);
    return v ? (JSON.parse(v) as T) : implicit;
  } catch {
    return implicit;
  }
}

export function scrie<T>(cheie: string, valoare: T): boolean {
  try {
    window.localStorage.setItem(PREFIX + cheie, JSON.stringify(valoare));
    return true;
  } catch {
    return false;
  }
}

export function stergeTot(): number {
  try {
    const chei = Object.keys(window.localStorage).filter((k) => k.startsWith(PREFIX));
    chei.forEach((k) => window.localStorage.removeItem(k));
    return chei.length;
  } catch {
    return 0;
  }
}

/** Hook: valoare persistentă local. `gata` devine true după citirea inițială (evită nepotrivirile la hidratare). */
export function useLocal<T>(cheie: string, implicit: T) {
  const [valoare, setValoare] = useState<T>(implicit);
  const [gata, setGata] = useState(false);
  useEffect(() => {
    setValoare(citeste(cheie, implicit));
    setGata(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cheie]);
  const seteaza = useCallback(
    (v: T | ((anterior: T) => T)) => {
      setValoare((ant) => {
        const nou = typeof v === 'function' ? (v as (a: T) => T)(ant) : v;
        scrie(cheie, nou);
        return nou;
      });
    },
    [cheie],
  );
  return [valoare, seteaza, gata] as const;
}
