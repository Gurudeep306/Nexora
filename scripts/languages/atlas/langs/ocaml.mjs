export default {
  install: { conda: ['ocaml=5.3.0'] },
  version: ['ocamlopt', ['-version'], /(\d+\.\d+)/, 'OCaml'],
  file: 'main.ml',
  // Every warning, less the ones about style that the usual build tool turns off too.
  build: [['/bin/sh', ['-c', 'ocamlopt -w +a-4-9-40-41-42-44-45-70 -o prog $(ls *.ml | grep -v main.ml) main.ml']]],
  run: ['./prog', []],
  // conda's compiler looks for its library where it was built.
  env: { OCAMLLIB: '{home}/lib/ocaml' },
}
