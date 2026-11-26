import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_DOCS, SIM_LIMITS, type DocItem, type SimInput } from '../lib/planner';

export type ObjetivoViagem = 'turismo' | 'temporario' | 'morar';
export type NivelIdioma = 'basico' | 'intermediario' | 'avancado' | 'fluente';

export interface Profile {
  nome: string;
  email: string;
  notificacoesEmail: boolean;
  nacionalidade: string;
  cidadanias: string[];
  idiomaNativo: string;
  nivelIngles: NivelIdioma;
  outrosIdiomas: string;
  objetivo: ObjetivoViagem;
  destino: string;
  embarque: string; // AAAA-MM-DD
  sim: SimInput;
  docs: DocItem[];
  checklist: Record<string, boolean>;
}

const KEY = 'wf:profile';

export function defaultProfile(): Profile {
  const d = new Date();
  d.setMonth(d.getMonth() + 18);
  return {
    nome: '',
    email: '',
    notificacoesEmail: true,
    nacionalidade: 'BR',
    cidadanias: ['BR'],
    idiomaNativo: 'Português',
    nivelIngles: 'intermediario',
    outrosIdiomas: '',
    objetivo: 'morar',
    destino: 'PT',
    embarque: d.toISOString().slice(0, 10),
    sim: { meta: SIM_LIMITS.meta.base, inicial: SIM_LIMITS.inicial.base, aporte: SIM_LIMITS.aporte.base },
    docs: DEFAULT_DOCS,
    checklist: {},
  };
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...defaultProfile(), ...JSON.parse(raw) } : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (profile) localStorage.setItem(KEY, JSON.stringify(profile));
      else localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, [profile]);

  const update = useCallback((patch: Partial<Profile>) => {
    setProfile((p) => (p ? { ...p, ...patch } : p));
  }, []);

  return { profile, setProfile, update };
}

/** Executa uma chamada de API e expõe loading/erro/dados. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  useEffect(() => {
    let alive = true;
    setState({ loading: true });
    fn()
      .then((data) => alive && setState({ data, loading: false }))
      .catch((e: Error) => alive && setState({ error: e.message, loading: false }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}