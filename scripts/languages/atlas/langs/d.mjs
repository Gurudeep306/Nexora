export default {
  install: { conda: ['ldc=1.41.0'] },
  version: ['ldc2', ['--version'], /DMD v(\d+\.\d+)/, 'D'],
  file: 'main.d',
  // -unittest changes only a program that has tests; -i finds its other modules.
  build: [['ldc2', ['-wi', '-i', '-unittest', '-of=prog', 'main.d']]],
  // The test report goes to stderr; a learner sees both in the same window.
  run: ['/bin/sh', ['-c', './prog 2>&1']],
}
