/** Is this trick written with its labelled lines (docs/gate/toc/BENCHMARK.md §6)? Then it is laid out by them. */
export const isTrick = (text: string) => text.includes('Works when:') && text.includes('Fails when:')
