import { store } from 'nexora:server'

const orders = store('orders')

export function saveOrder(row) {
  return orders.insert(row)
}

export function loadOrder(id) {
  return orders.get(id)
}
