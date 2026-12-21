export const getBrowserWindow = (): Window | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return window;
};
