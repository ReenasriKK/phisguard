export const formatDate = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString('en', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return iso; }
};

export const truncateUrl = (url: string, n: number): string =>
  url?.length > n ? url.slice(0, n) + '…' : url;
