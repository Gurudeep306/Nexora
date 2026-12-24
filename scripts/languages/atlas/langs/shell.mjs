export default {
  install: { apt: ['bash', 'gawk', 'bc'] },
  version: ['/bin/bash', ['--version'], /version (\d+\.\d+)/, 'Bash'],
  file: 'main.sh',
  run: ['/bin/bash', ['main.sh']],
}
