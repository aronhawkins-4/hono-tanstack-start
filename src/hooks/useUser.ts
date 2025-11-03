import { authClient } from '@/lib/auth-client.client';

export const useUser = () => {
  const { data } = authClient.useSession();
  if (!data || !data.session) {
    return { session: null, user: null };
  }

  return { session: data.session, user: data.user };
};
