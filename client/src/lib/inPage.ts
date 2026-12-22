import { createContext } from 'react'

/** True inside a page's own content (the shell sets it), so the sidebar's or the top bar's requests never count as the page waiting. */
export const InPage = createContext(false)
