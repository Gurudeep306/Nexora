import { store } from 'nexora:server'

const charges = store('charges')

export const payments = {
  charge: async ({ amount, currency, paymentMethodId }) => charges.insert({ amount: Number(amount), currency, paymentMethodId }),
}
