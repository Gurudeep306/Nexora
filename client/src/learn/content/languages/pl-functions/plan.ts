/** The words, inputs and questions every language shares on this stop. */
export const plan = {
  pages: {
    define: { watch: 'A call pushes a frame, works, and is replaced by the value it hands back.', ask: { q: 'What does the second line print?', answer: '16', why: 'Inside first: square(2) becomes 4, then square(4) becomes 16.' } },
    params: { watch: 'Arguments go to parameters by position: first to first, second to second.', ask: { q: 'The second call swaps the arguments. What does it print?', answer: '0 5', why: '17 does not fit into 5 at all, so all 5 are left over.' } },
    stack: { watch: 'Each call gets its own frame on top. The one below waits.', ask: { q: 'What does the last line print?', answer: 'main: 1 32', why: 'Three variables are called x, one per frame. b never touches the x of main.' } },
    overloading: { watch: 'Two functions, one name: who answers the call depends on the language.', ask: { q: 'The square has side 4, the circle radius 4.0. What does the first line print?', answer: '16', why: '4 × 4 = 16. The circle is a different function with its own sum.' } },
    defaults: { watch: 'Leave an argument out and the default takes its place.', ask: { q: 'What does the first line print?', answer: 'Hello Asha', why: 'No greeting was given, so the default is used.' } },
  },
  arrange: { goal: 'Put the lines in order so the program prints 25.', out: '25\n' },
  makes: {
    cube: {
      page: 'define',
      goal: 'Finish cube so it hands back n × n × n.',
      hints: ['The program already reads n and prints the result.', 'Only the line that hands a value back is wrong.', 'Multiply n by itself three times and hand that back.'],
      tests: [{ in: '3\n', out: '27\n' }, { in: '-2\n', out: '-8\n' }, { in: '0\n', out: '0\n' }, { in: '10\n', out: '1000\n' }],
    },
    order: {
      page: 'params',
      goal: 'Finish order so it hands back the smaller number first, then the larger.',
      hints: ['Two results, always in the same order: small, large.', 'Compare a and b first.', 'If a is smaller hand back a then b, else b then a.'],
      tests: [{ in: '9 4\n', out: '4 9\n' }, { in: '4 9\n', out: '4 9\n' }, { in: '-1 -5\n', out: '-5 -1\n' }, { in: '7 7\n', out: '7 7\n' }],
    },
    total: {
      page: 'defaults',
      goal: 'Add tax to a price. The percent may be left out; then it is 18.',
      hints: ['price × percent ÷ 100 is the tax.', '18 must be used only when no percent came in.', 'A percent of 0 was given on purpose: it is not "left out".'],
      tests: [{ in: '100\n', out: '118\n' }, { in: '100 5\n', out: '105\n' }, { in: '200 0\n', out: '200\n' }, { in: '50\n', out: '59\n' }],
    },
  },
}
