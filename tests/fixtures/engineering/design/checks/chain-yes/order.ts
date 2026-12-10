export interface Order {
  customer: { address: { line(): string } }
  buyer(): { home(): { city(): string } }
}
