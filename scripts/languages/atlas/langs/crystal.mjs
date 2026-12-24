export default {
  install: { apt: ['crystal', 'gcc', 'libpcre2-dev', 'libgc-dev', 'libevent-dev'] },
  version: ['crystal', ['--version'], /Crystal (\d+\.\d+)/, 'Crystal'],
  file: 'main.cr',
  build: [['crystal', ['build', '--no-color', '-o', 'prog', 'main.cr']]],
  run: ['./prog', []],
}
