export default {
  install: { conda: ['tk=8.6.13'] },
  version: ['/bin/sh', ['-c', 'echo "puts [info patchlevel]" | tclsh8.6'], /(\d+\.\d+)/, 'Tcl'],
  file: 'main.tcl',
  run: ['tclsh8.6', ['main.tcl']],
}
