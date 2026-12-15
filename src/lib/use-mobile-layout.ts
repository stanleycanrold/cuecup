import { useSyncExternalStore } from "react";

function subscribeViewport(update: () => void) {
  const media = window.matchMedia("(max-width: 767px)");
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

export function useMobileLayout() {
  return useSyncExternalStore(
    subscribeViewport,
    () => window.matchMedia("(max-width: 767px)").matches,
    () => null,
  );
}
