import { createContext, useContext, useEffect, useState } from "react"



type ClientConfigProviderProps = {
    children: React.ReactNode
    config: Record<string, string>

}

type ClientConfigProviderState = {
    config: Record<string, string>
}

const initialState: ClientConfigProviderState = {
    config: {}
}

const ClientConfigProviderContext = createContext<ClientConfigProviderState>(initialState)

export function ClientConfigProvider({
    children,
    config = {}
}: ClientConfigProviderProps) {

    const [clientConfig, setClientConfig] = useState<Record<string, string>>(config)

    useEffect(() => {
        setClientConfig(config)
        console.log('Client Config in Provider:', clientConfig);
    }, [config])

    return (
        <ClientConfigProviderContext.Provider value={{ config: clientConfig }}>
            {children}
        </ClientConfigProviderContext.Provider>
    )
}

export const useClientConfig = () => {
    const context = useContext(ClientConfigProviderContext)

    if (context === undefined)
        throw new Error("useClientConfig must be used within a ClientConfigProvider")

    return context
}