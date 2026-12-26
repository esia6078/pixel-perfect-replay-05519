import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import type { Snapshot } from '../models/data';
import type { StorageRepository } from '../repositories/storage';
type Store = { data: Snapshot; run: (operation: (repo: StorageRepository) => Promise<void>, message?: string) => Promise<boolean>; busy: boolean };
const StoreContext = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Snapshot | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const repo = useRef<StorageRepository | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => { let live = true; import('../repositories/dexie').then(async ({ DexieRepository }) => { const repository = new DexieRepository(); repo.current = repository; const snapshot = await repository.read(); if (live) setData(snapshot); }).catch(() => { if (live) setError('Nie można otworzyć lokalnego zapisu. Sprawdź, czy przeglądarka pozwala przechowywać dane.'); }); return () => { live = false; }; }, []);
  const run: Store['run'] = async (operation, message) => {
    const repository = repo.current;
    if (!repository) return false;
    setBusy(true);
    const result = queue.current.then(async () => {
      try { await operation(repository); setData(await repository.read()); if (message) toast.success(message); return true; }
      catch (e) { toast.error(e instanceof Error ? e.message : 'Nie udało się zapisać. Spróbuj ponownie.'); return false; }
    });
    queue.current = result;
    const ok = await result;
    setBusy(false);
    return ok;
  };
  if (error) return <div className="startup"><h1>Twój lokalny dziennik</h1><p role="alert">{error}</p><button className="btn primary" onClick={() => window.location.reload()}>Spróbuj ponownie</button></div>;
  if (!data) return <div className="startup"><div className="brand-symbol">D</div><p>Otwieram Twój dziennik…</p></div>;
  return <StoreContext.Provider value={{ data, run, busy }}>{children}</StoreContext.Provider>;
}
export function useStore() { const store = useContext(StoreContext); if (!store) throw new Error('Brak lokalnego repozytorium'); return store; }
