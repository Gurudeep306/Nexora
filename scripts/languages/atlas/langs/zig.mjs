export default {
  install: { conda: ['zig=0.14.1'] },
  version: ['zig', ['version'], /(\d+\.\d+)/, 'Zig'],
  file: 'main.zig',
  // A page with `test` blocks is run by `zig test`, which reports on stderr.
  build: [['/bin/sh', ['-c', 'grep -q "^test " main.zig || zig build-exe main.zig -femit-bin=prog']]],
  run: ['/bin/sh', ['-c', 'if [ -f prog ]; then ./prog; else zig test main.zig 2>&1; fi']],
  // Which start code of Zig's own library called `main` is no help to a reader, and names a folder of this machine.
  tidy: (s) => s.replace(/\n+referenced by:\n[\s\S]*$/, ''),
}
