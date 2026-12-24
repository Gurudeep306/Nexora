export default {
  install: { conda: ['sbcl=2.6.11'] },
  version: ['sbcl', ['--version'], /SBCL (\d+\.\d+)/, 'SBCL'],
  file: 'main.lisp',
  run: ['sbcl', ['--script', 'main.lisp']],
  // An error is followed by the whole call stack of the compiler itself; the page shows the message.
  tidy: (s) => s.replace(/\n+Backtrace for: [\s\S]*$/, ''),
}
