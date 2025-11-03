import { getUserId } from '@/lib/auth-helpers';

import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: App,
  beforeLoad: async () => {
    const userId = await getUserId();
    return {
      userId,
    }
  },
  loader: async ({ context }) => {
    if (!context.userId) {
      throw redirect({ to: '/login' })
    }
    throw redirect({ to: '/dashboard' })
  }
})

function App() {





  return (
    <div className="min-h-screen bg-foreground">
      <h1 className='text-3xl text-background'>Home Page</h1>
    </div>
  )
}
