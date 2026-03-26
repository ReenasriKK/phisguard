export const isValidUrl = (url: string): boolean => {
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`);
    return !!u.hostname;
  } catch {
    return false;
  }
};

export const normalizeUrl = (url: string): string =>
  url.startsWith('http') ? url : `https://${url}`;
