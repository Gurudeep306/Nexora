export default {
  install: { conda: ['elixir=1.18.4', 'erlang=27.3.4'] },
  version: ['elixir', ['--version'], /Elixir (\d+\.\d+)/, 'Elixir'],
  file: 'main.exs',
  run: ['elixir', ['main.exs']],
  env: { NO_COLOR: '1' },
}
