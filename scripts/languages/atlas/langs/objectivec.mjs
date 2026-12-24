// Apple's own compiler and Foundation, on a Mac: the free versions elsewhere
// have no ARC and no `list[0]`, which every Objective-C programmer uses.
export default {
  on: 'darwin',
  version: ['clang', ['--version'], /Apple clang version (\d+)/, 'Apple Clang'],
  file: 'main.m',
  build: [['/bin/sh', ['-c', 'clang -fobjc-arc -Wall -Wextra -Wno-unused-parameter -O1 -framework Foundation -o prog *.m']]],
  run: ['./prog', []],
}
