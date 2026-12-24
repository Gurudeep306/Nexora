export default {
  install: { conda: ['ruby=3.4.8'] },
  version: ['ruby', ['--version'], /ruby (\d+\.\d+)/, 'Ruby'],
  file: 'main.rb',
  run: ['ruby', ['-w', 'main.rb']],
}
