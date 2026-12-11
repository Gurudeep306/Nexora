import { store } from 'nexora:server'

const charges = store('charges')

export const payments = {
  charge: async (card, amount) => charges.insert({ card, amount: Number(amount) }),
}
