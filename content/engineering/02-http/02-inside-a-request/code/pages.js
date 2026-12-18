const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const rupees = (n) => (n === null || n === undefined ? '' : `₹${n}`)

const page = (title, body) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title></head><body><h1>${esc(title)}</h1>${body}<p class="note">A teaching shop: no money moves and nothing is sent.</p></body></html>`

export const pages = {
  cart: ({ items }) => {
    const first = items[0]
    return page(
      'Cart',
      `<p id="cart-item">${esc(first.name)}, ${rupees(first.price)}</p>
<form id="pay" method="post" action="/orders"><input type="hidden" name="item" value="${esc(first.id)}"><button id="pay-button">Pay ${rupees(first.price)}</button></form>
<p><a id="to-cart" href="/cart">Back to the cart</a></p>`,
    )
  },
  thanks: ({ order }) =>
    page('Thank you', `<p id="result">Order ${esc(order.id)} is placed: ${esc(order.item)}, ${rupees(order.price)}.</p><p><a id="to-cart" href="/cart">Back to the cart</a></p>`),
  order: ({ order }) =>
    order
      ? page(`Order ${order.id}`, `<p id="result">Thank you. Order ${esc(order.id)} is placed: ${esc(order.item)}, ${rupees(order.price)}.</p><p><a id="to-cart" href="/cart">Back to the cart</a></p>`)
      : page('Not found', '<p id="result">There is no such order.</p>'),
}
