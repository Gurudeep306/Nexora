export default {
  install: { apt: ['perl'] },
  version: ['/usr/bin/perl', ['--version'], /\(v(\d+\.\d+)/, 'Perl'],
  file: 'main.pl',
  run: ['/usr/bin/perl', ['main.pl']],
}
