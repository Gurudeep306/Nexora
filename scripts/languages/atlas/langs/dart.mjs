export default {
  install: {
    get: [{ url: 'https://storage.googleapis.com/dart-archive/channels/stable/release/3.7.3/sdk/dartsdk-linux-x64-release.zip', sha256: 'b772a2807d2fcf08b4edcff998123b0e87391c12067ad0cf11f7c50ca31982b2' }],
  },
  version: ['{home}/dart-sdk/bin/dart', ['--version'], /version: (\d+\.\d+)/, 'Dart'],
  file: 'main.dart',
  run: ['{home}/dart-sdk/bin/dart', ['--enable-asserts', 'main.dart']],
  env: { DART_SUPPRESS_ANALYTICS: 'true' },
}
