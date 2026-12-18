const items = [
  { id: 'book', name: 'A book', price: 499 },
  { id: 'pen', name: 'A pen', price: 49 },
  { id: 'lamp', name: 'A desk lamp', price: 899 },
]

export const catalog = {
  all: () => items.map((i) => ({ ...i })),
  item: (id) => items.find((i) => i.id === id) ?? null,
  price: (id) => items.find((i) => i.id === id)?.price ?? null,
}
