export default {
  install: { conda: ['lua=5.4.7'] },
  version: ['lua', ['-v'], /Lua (\d+\.\d+)/, 'Lua'],
  file: 'main.lua',
  run: ['lua', ['main.lua']],
}
