/** Opens Customize sidebar from anywhere (the sidebar header, "More", the header's right-click menu); CustomizeHost listens. */
export const CUSTOMIZE_EVENT = 'nexora:customize-sidebar'
export const openCustomize = () => window.dispatchEvent(new Event(CUSTOMIZE_EVENT))
