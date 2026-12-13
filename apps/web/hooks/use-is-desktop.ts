import { useSyncExternalStore } from "react";

const DESKTOP_MEDIA_QUERY = "(min-width: 768px)";

let desktopMediaQuery: MediaQueryList | null = null;

const getDesktopMediaQuery = () => {
  desktopMediaQuery ??= window.matchMedia(DESKTOP_MEDIA_QUERY);
  return desktopMediaQuery;
};

const subscribe = (onChange: () => void) => {
  const mediaQuery = getDesktopMediaQuery();
  mediaQuery.addEventListener("change", onChange);

  return () => mediaQuery.removeEventListener("change", onChange);
};

const getSnapshot = () => getDesktopMediaQuery().matches;
const getServerSnapshot = () => false;

export const useIsDesktop = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
