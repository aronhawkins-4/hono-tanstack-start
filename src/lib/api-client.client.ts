import { useClientConfig } from '@/components/client-config-provider';
import { AppType } from '@backend/index';
import { hc } from 'hono/client';

// Access VITE_ prefixed environment variables on the client side
// These are injected at build time by Vite and available via import.meta.env
// const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8787';
// console.log('API URL:', import.meta.env.VITE_API_URL);
// console.log('ENV', import.meta.env);
// export const apiClient = hc<AppType>(apiUrl.endsWith('/') ? apiUrl : `${apiUrl}/`);
export const useApiClient = () => {
  const { config: clientConfig } = useClientConfig();
  const apiUrl = clientConfig.VITE_API_URL || 'http://localhost:8787';
  return hc<AppType>(apiUrl.endsWith('/') ? apiUrl : `${apiUrl}/`);
};
