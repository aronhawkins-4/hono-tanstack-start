import { createMiddleware } from '@tanstack/react-start';
import { authClient } from './auth-client.server';

export const authMiddleware = createMiddleware().server(async ({ request, next }) => {
  const { data: sessionData } = await authClient().getSession({
    fetchOptions: {
      headers: request.headers,
    },
  });
  return await next({
    context: {
      user: {
        id: sessionData?.user?.id,
        name: sessionData?.user?.name,
        email: sessionData?.user?.email,
        image: sessionData?.user?.image,
      },
    },
  });
});
