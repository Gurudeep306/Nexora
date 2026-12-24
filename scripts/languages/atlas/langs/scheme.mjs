export default {
  install: { conda: ['guile=3.0.11'] },
  version: ['guile', ['--version'], /Guile\) (\d+\.\d+)/, 'Guile'],
  file: 'main.scm',
  run: ['guile', ['--no-auto-compile', '-L', '.', 'main.scm']],
}
