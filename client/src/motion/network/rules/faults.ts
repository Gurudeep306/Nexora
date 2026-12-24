/*
  Nexora Motion, network: which part of the network is broken? Every test of a user needs all that the one before it needs, and one
  thing more, so the first test that fails names the fault. Checked against content/gate-notes/_checks/cn/_ch14_whole.py.
*/
export const PARTS = ['DHCP', 'ARP', 'NAT', 'Route', 'Program', 'DNS'] as const
export type PartName = (typeof PARTS)[number]
export interface Test {
  name: string
  /** What must work for it. */
  needs: PartName[]
}
export const TESTS: Test[] = [
  { name: 'an address of its own', needs: ['DHCP'] },
  { name: 'ping the gateway', needs: ['DHCP', 'ARP'] },
  { name: 'ping the server', needs: ['DHCP', 'ARP', 'NAT', 'Route'] },
  { name: 'page by number', needs: ['DHCP', 'ARP', 'NAT', 'Route', 'Program'] },
  { name: 'page by name', needs: ['DHCP', 'ARP', 'NAT', 'Route', 'Program', 'DNS'] },
]
export const works = (t: Test, broken?: PartName) => !broken || !t.needs.includes(broken)
/** The first test that fails, or -1. */
export const firstFailure = (broken?: PartName) => TESTS.findIndex((t) => !works(t, broken))
