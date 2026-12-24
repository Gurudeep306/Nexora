export default {
  install: { conda: ['powershell=7.5.4'] },
  version: ['pwsh', ['--version'], /PowerShell (\d+\.\d+)/, 'PowerShell'],
  file: 'main.ps1',
  run: ['pwsh', ['-NoProfile', '-NonInteractive', '-File', 'main.ps1']],
  // Its error messages are coloured even when nobody watches.
  tidy: (s) => s.replace(/\x1b\[[\d;]*m/g, ''),
  env: { NO_COLOR: '1', POWERSHELL_TELEMETRY_OPTOUT: '1' },
}
