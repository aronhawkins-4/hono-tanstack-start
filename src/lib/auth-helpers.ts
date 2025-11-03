import { createServerFn } from '@tanstack/react-start';
import { authMiddleware } from './auth-middleware';
import { authClient } from './auth-client.server';
import { redirect } from '@tanstack/react-router';

export const getUserId = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    return context?.user.id;
  });

export const getCurrentUser = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    return context?.user;
  });

export const signOut = async () => {
  await authClient().signOut({
    fetchOptions: {
      onSuccess: () => {
        console.log('Signed out successfully');
        redirect({ to: '/' });
      },
      onError: (error) => {
        console.error('Error signing out:', error);
      },
    },
  });
};
