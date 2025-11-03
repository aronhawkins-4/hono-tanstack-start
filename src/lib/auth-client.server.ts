import { createAuthClient } from 'better-auth/react';
export const authClient = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8787';
  console.log('Auth Client API URL:', apiUrl);
  return createAuthClient({
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: apiUrl,
  });
};
