import { useSyncExternalStore } from "react";
import { readPersist, subscribePersist, writePersist } from "@/lib/persist";

export function usePreference(key: string, initial = false) {
  const enabled = useSyncExternalStore(
    subscribePersist,
    () => (readPersist(key) || String(initial)) === "true",
    () => initial,
  );
  return [enabled, (value: boolean) => writePersist(key, String(value))] as const;
}

type Connection = EventTarget & { type?: string; saveData?: boolean };

function connection() {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

function onConnectionChange(update: () => void) {
  const network = connection();
  network?.addEventListener("change", update);
  return () => network?.removeEventListener("change", update);
}

export function usePreviewAllowed() {
  const [allowData] = usePreference("cc-mobile-previews");
  const limited = useSyncExternalStore(
    onConnectionChange,
    () => connection()?.type === "cellular" || !!connection()?.saveData,
    () => false,
  );
  return allowData || !limited;
}
