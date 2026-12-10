const configuredApiUrl = import.meta.env.VITE_API_URL as string | undefined;
export const API_BASE_URL = configuredApiUrl
  ? (/^https?:\/\//i.test(configuredApiUrl) ? configuredApiUrl : `https://${configuredApiUrl}`)
  : 'http://localhost:5000';
