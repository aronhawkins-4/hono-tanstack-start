import { Button } from '@/components/ui/button'
import { apiClient } from '@/lib/api-client.server';

import { getCurrentUser, getUserId, signOut } from '@/lib/auth-helpers';

import { createFileRoute, redirect } from '@tanstack/react-router'

import { useEffect, useRef, useState } from 'react';



interface ChatMessage {
  message: string;
  timestamp: number;
  id?: string;
  userId: string
  username?: string | null;
  type?: 'chat_message';
}

// Define the structure of a session count message
interface SessionCountMessage {
  type: 'session_count';
  count: number;
  timestamp: number;
}

export const Route = createFileRoute('/dashboard/')({
  component: RouteComponent,
  beforeLoad: async () => {
    const userId = await getUserId();
    const currentUser = await getCurrentUser();

    return {
      userId,
      currentUser
    }
  },
  loader: async ({ context }) => {
    if (!context.currentUser.id) {
      throw redirect({ to: '/' })
    }

    const response = await apiClient().api.messages.$get({ query: { limit: 10 } })
    if (response.ok) {
      const recentMessages = await response.json();
      return { user: context.currentUser, recentMessages: recentMessages.reverse() };
    }
    return { user: context.currentUser, recentMessages: [] };
  }
})

function RouteComponent() {
  const { user, recentMessages } = Route.useLoaderData();
  const [messages, setMessages] = useState<ChatMessage[]>(recentMessages || []);
  const [isConnected, setIsConnected] = useState(false);
  const [clientCount, setClientCount] = useState<number>(0);
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);



  const handleSendMessage = (message: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const chatMessage: ChatMessage = {
        id: crypto.randomUUID(),
        userId: user.id!,
        username: user.name || 'Anonymous',
        message,
        timestamp: Date.now(),
      };
      const messageStr = JSON.stringify(chatMessage);
      console.log('Sending to server:', messageStr);
      wsRef.current.send(messageStr);
      setMessages((prev) => [...prev, chatMessage]);
    } else {
      console.error('WebSocket is not open');
    }
  }

  const scrollToBottom = (behavior: ScrollBehavior) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior });
    }
  }

  useEffect(() => {

    scrollToBottom('instant');

    const connectWebSocket = () => {
      // Create WebSocket connection
      const wsUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8787').replace('http', 'ws') + '/ws';
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      // Set up WebSocket event listeners
      ws.addEventListener('open', () => {
        console.log('WebSocket connected');
        setIsConnected(true);
      });

      ws.addEventListener('message', (event: MessageEvent) => {
        const data = JSON.parse(event.data) as ChatMessage | SessionCountMessage;
        if (data.type === 'session_count') {
          console.log('Session count update from server:', data.count);
          setClientCount(data.count);
          return;
        }
        console.log('Received from server:', data);
        setMessages((prev) => [...prev, data]);
      });

      ws.addEventListener('error', (error: Event) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      });

      ws.addEventListener('close', (event: CloseEvent) => {
        console.log('WebSocket disconnected', event.reason);
        setIsConnected(false);
      });
    };

    // Initial connection attempt
    connectWebSocket();

    // Cleanup on component unmount
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [])

  useEffect(() => {
    if (messages[messages.length - 1]?.userId === user.id) {
      scrollToBottom('smooth');
    }
  }, [messages]);


  if (!user) return;
  return (
    <div className="min-h-screen bg-background">
      <section className="relative py-20 px-6 text-center overflow-hidden">
        {/* WebSocket Status */}
        <div className="mb-6">
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${isConnected ? 'bg-chart-2/20 text-chart-2' : 'bg-destructive/20 text-destructive'
            }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-chart-2' : 'bg-destructive'
              }`}></div>
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
          {clientCount > 0 && (
            <p className="text-foreground mt-2">
              Connected clients: <span className="font-bold">{clientCount}</span>
            </p>
          )}
        </div>

        {/* Custom Message Input */}
        <div className="mb-6 max-w-md mx-auto">
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputMessage.trim()) {
                  handleSendMessage(inputMessage);
                  setInputMessage('');
                }
              }}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground"
              disabled={!isConnected}
            />
            <Button
              onClick={() => {
                if (inputMessage.trim()) {
                  handleSendMessage(inputMessage);
                  setInputMessage('');
                }
              }}
              disabled={!isConnected || !inputMessage.trim()}
            >
              Send
            </Button>
          </div>
        </div>

        {messages.length > 0 && (
          <div className="mt-10 max-w-2xl mx-auto bg-card rounded-lg shadow-lg overflow-hidden border border-border">
            <div className="bg-muted px-4 py-3 border-b border-border">
              <h3 className="text-lg font-semibold text-card-foreground">Chat Room</h3>
            </div>
            <div className="h-80 overflow-y-auto p-4 space-y-6 bg-card">
              {messages.map((msg) => (
                <div key={msg.id} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 flex items-center justify-center bg-primary rounded-full text-primary-foreground text-sm font-medium">
                      {msg?.username?.charAt(0).toUpperCase()}
                    </div>
                    <span className={`${msg.userId === user.id ? 'text-chart-2' : 'text-chart-1'} font-medium text-sm`}>{msg.username}</span>
                    <span className="text-muted-foreground text-xs">
                      {new Date(msg.timestamp).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="ml-10 bg-secondary rounded-lg px-3 py-2 text-secondary-foreground wrap-break-word w-fit">
                    {msg.message}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}
      </section>
      <div className='flex justify-center'>
        <Button onClick={async () => await signOut()}>Sign Out</Button>
      </div>
    </div>
  )
}
