export default {
  install: { conda: ['nim=2.2.6', 'gcc_linux-64=13'] },
  version: ['nim', ['--version'], /Version (\d+\.\d+)/, 'Nim'],
  file: 'main.nim',
  build: [['nim', ['c', '--hints:off', '--colors:off', '--nimcache:cache', '-o:prog', 'main.nim']]],
  run: ['./prog', []],
}
