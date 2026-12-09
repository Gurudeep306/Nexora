export const pages = {
  cart: (items) => `<h1>Cart</h1><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`,
  order: (o) => `<h1>Order ${o.id}</h1><p>${o.item} for ${o.price}</p>`,
}
