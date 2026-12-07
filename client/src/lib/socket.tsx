import { createContext, useContext, useEffect, useState } from 'react'
import type { Socket } from 'socket.io-client'
import { useAuth } from '@/context/AuthContext'
import { API_BASE } from '@/lib/api'

const SocketContext = createContext<Socket | null>(null)

export function SocketProvider({ children, enabled = true }: { children: React.ReactNode; enabled?: boolean }) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const { user } = useAuth()
  const username = user?.username

  useEffect(() => {
    if (!enabled || !username) return
    // Same origin by default (Vite proxies /socket.io in dev); on the split
    // deploy VITE_API_URL points at the API host. Either way the session cookie
    // rides along on the handshake (withCredentials); the server derives who we
    // are from it and registers presence on connect — no username is sent.
    // The client library loads on its own (not in the first page's script): the
    // page draws first, the live connection follows a moment later.
    const opts = { transports: ['websocket', 'polling'], withCredentials: true }
    let connection: Socket | null = null
    let gone = false
    void import('socket.io-client').then(({ io }) => {
      if (gone) return
      connection = API_BASE ? io(API_BASE, opts) : io(opts)
      connection.on('connect', () => setSocket(connection))
      connection.on('disconnect', () => setSocket(null))
    })
    return () => {
      gone = true
      connection?.disconnect()
    }
  }, [enabled, username])

  return <SocketContext.Provider value={enabled && username ? socket : null}>{children}</SocketContext.Provider>
}

export function useSocket(): Socket | null {
  return useContext(SocketContext)
}
