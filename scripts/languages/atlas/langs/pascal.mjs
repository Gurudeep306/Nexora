export default {
  install: { apt: ['fp-compiler', 'fp-units-base', 'fp-units-fcl'] },
  version: ['fpc', ['-iV'], /(\d+\.\d+)/, 'Free Pascal'],
  file: 'main.pas',
  // Errors and warnings only, not the compiler's name and its line count.
  build: [['fpc', ['-l-', '-v0ew', '-oprog', 'main.pas']]],
  run: ['./prog', []],
}
