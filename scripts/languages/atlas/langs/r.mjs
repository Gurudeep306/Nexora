export default {
  install: { conda: ['r-base=4.4.1'] },
  version: ['Rscript', ['--version'], /version (\d+\.\d+)/, 'R'],
  file: 'main.R',
  run: ['Rscript', ['main.R']],
}
