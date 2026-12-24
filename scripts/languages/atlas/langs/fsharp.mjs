export default {
  install: { conda: ['dotnet-sdk=9.0.317'] },
  version: ['{home}/lib/dotnet/dotnet', ['fsi', '--version'], /F# ([\d.]+\d)/, 'F#'],
  file: 'main.fsx',
  run: ['{home}/lib/dotnet/dotnet', ['fsi', '--quiet', '--nologo', 'main.fsx']],
  env: { DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_ROOT: '{home}/lib/dotnet' },
}
