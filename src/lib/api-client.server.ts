import { AppType } from '@backend/index';
import { hc } from 'hono/client';

// Access VITE_ prefixed environment variables on the client side
// These are injected at build time by Vite and available via import.meta.env
// const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8787';
// console.log('API URL:', import.meta.env.VITE_API_URL);
// console.log('ENV', import.meta.env);
// export const apiClient = hc<AppType>(apiUrl.endsWith('/') ? apiUrl : `${apiUrl}/`);
export const apiClient = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8787';
  console.log('API URL', apiUrl);
  return hc<AppType>(apiUrl.endsWith('/') ? apiUrl : `${apiUrl}/`);
};
