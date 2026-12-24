const MAVEN = 'https://repo1.maven.org/maven2/org/clojure'

export default {
  install: {
    conda: ['openjdk=21.0.10'],
    get: [
      { url: `${MAVEN}/clojure/1.12.0/clojure-1.12.0.jar`, sha256: 'c45333006441a059ea9fdb1341fc6c1f40b921a10dccd82665311e48a0384763', to: 'clojure.jar' },
      { url: `${MAVEN}/spec.alpha/0.5.238/spec.alpha-0.5.238.jar`, sha256: '94cd99b6ea639641f37af4860a643b6ed399ee5a8be5d717cff0b663c8d75077', to: 'spec.jar' },
      { url: `${MAVEN}/core.specs.alpha/0.4.74/core.specs.alpha-0.4.74.jar`, sha256: 'eb73ac08cf49ba840c88ba67beef11336ca554333d9408808d78946e0feb9ddb', to: 'specs.jar' },
    ],
  },
  version: ['java', ['-cp', '{home}/clojure.jar:{home}/spec.jar:{home}/specs.jar', 'clojure.main', '-e', '(clojure-version)'], /(\d+\.\d+)/, 'Clojure'],
  file: 'main.clj',
  run: ['java', ['-cp', '{home}/clojure.jar:{home}/spec.jar:{home}/specs.jar:.', 'clojure.main', 'main.clj']],
}
