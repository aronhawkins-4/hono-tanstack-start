import { createRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import * as TanstackQuery from './integrations/tanstack-query/root-provider'

// Import the generated route tree
import { routeTree } from './routeTree.gen'
import { ThemeProvider } from './components/theme-provider'
import { ClientConfigProvider } from './components/client-config-provider'

// Create a new router instance
export const getRouter = () => {
  const rqContext = TanstackQuery.getContext()
  // console.log('env in Router:', process.env)
  // const clientConfig: Record<string, string> = Object.entries(process.env)
  //   .filter(([key]) => key.startsWith('VITE_'))
  //   .reduce(
  //     (acc, [key, value]) => ({
  //       ...acc,
  //       [key]: value ?? '',
  //     }),
  //     {},
  //   )
  // console.log('Client Config in Router:', clientConfig);
  const router = createRouter({
    routeTree,
    context: { ...rqContext },
    defaultPreload: 'intent',
    Wrap: (props: { children: React.ReactNode }) => {
      return (
        <TanstackQuery.Provider {...rqContext}>
          {/* <ClientConfigProvider config={clientConfig}> */}
          <ThemeProvider defaultTheme='dark' storageKey='theme'>
            {props.children}
          </ThemeProvider>
          {/* </ClientConfigProvider> */}
        </TanstackQuery.Provider>
      )
    },
  })

  setupRouterSsrQueryIntegration({ router, queryClient: rqContext.queryClient })

  return router
}
