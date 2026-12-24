export default {
  install: { conda: ['ghc=9.10.3'] },
  version: ['ghc', ['--version'], /version (\d+\.\d+)/, 'GHC'],
  file: 'main.hs',
  // -Wall, less the warnings that ask a short program for more words.
  build: [['ghc', ['-v0', '-Wall', '-Wno-missing-signatures', '-Wno-type-defaults', '-Wno-name-shadowing', '-o', 'prog', 'main.hs']]],
  run: ['./prog', []],
}
