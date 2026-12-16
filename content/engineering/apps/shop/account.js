const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const fields = ['name', 'line', 'landmark', 'city', 'pin']

const line = (address) =>
  fields
    .filter((f) => address[f] !== undefined && address[f] !== null)
    .map((f) => esc(address[f]))
    .join(', ')

export const account = {
  page: ({ addresses }) =>
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Your addresses</title></head><body><h1>Your addresses</h1>${
      addresses.length ? `<ol id="addresses">${addresses.map((a) => `<li><a id="address-${esc(a.id)}" href="/addresses/${esc(a.id)}">${line(a) || '(empty)'}</a></li>`).join('')}</ol>` : '<p id="addresses">No saved addresses.</p>'
    }<p class="note">A teaching shop: no money moves and nothing is sent.</p></body></html>`,
}
