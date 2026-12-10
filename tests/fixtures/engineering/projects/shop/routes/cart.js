import { cartPage } from '../views/pages.js'

export function showCart(req, res) {
  res.send(cartPage(['book']))
}
