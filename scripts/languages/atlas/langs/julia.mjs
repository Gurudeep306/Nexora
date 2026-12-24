export default {
  install: { conda: ['julia=1.10.4'] },
  version: ['julia', ['--version'], /version (\d+\.\d+)/, 'Julia'],
  file: 'main.jl',
  run: ['julia', ['--startup-file=no', '--color=no', 'main.jl']],
}
