export default {
  install: { apt: ['php8.3-cli', 'php8.3-mbstring'] },
  version: ['php8.3', ['--version'], /PHP (\d+\.\d+)/, 'PHP'],
  file: 'main.php',
  run: ['php8.3', ['-n', '-d', 'extension=mbstring', '-d', 'display_errors=stderr', '-d', 'html_errors=0', '-d', 'zend.assertions=1', 'main.php']],
}
