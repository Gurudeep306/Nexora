const MAVEN = 'https://repo1.maven.org/maven2/org/scala-lang'

export default {
  install: {
    conda: ['openjdk=21.0.10'],
    get: [
      { url: `${MAVEN}/scala-compiler/2.13.15/scala-compiler-2.13.15.jar`, sha256: '4c200cd193c082bec14a2a2dffe6a1ba5f8130b1b27c79ee54c936dfcafc8ed9', to: 'compiler.jar' },
      { url: `${MAVEN}/scala-library/2.13.15/scala-library-2.13.15.jar`, sha256: '8e4dbc3becf70d59c787118f6ad06fab6790136a0699cd6412bc9da3d336944e', to: 'library.jar' },
      { url: `${MAVEN}/scala-reflect/2.13.15/scala-reflect-2.13.15.jar`, sha256: '78d0cc350e1ee42d87c6e11cf5b0dc7bf0b70829c00aa38f27bfb019d439dc11', to: 'reflect.jar' },
    ],
  },
  version: ['java', ['-cp', '{home}/compiler.jar:{home}/library.jar:{home}/reflect.jar', 'scala.tools.nsc.Main', '-version'], /version (\d+\.\d+)/, 'Scala'],
  file: 'Main.scala',
  build: [['/bin/sh', ['-c', 'java -cp {home}/compiler.jar:{home}/library.jar:{home}/reflect.jar scala.tools.nsc.Main -cp {home}/library.jar -deprecation -feature -Xlint -d . *.scala']]],
  run: ['java', ['-cp', '{home}/library.jar:.', 'Main']],
}
