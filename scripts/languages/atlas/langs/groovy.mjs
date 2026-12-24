const MAVEN = 'https://repo1.maven.org/maven2/org/apache/groovy'

export default {
  install: {
    conda: ['openjdk=21.0.10'],
    get: [
      { url: `${MAVEN}/groovy/4.0.23/groovy-4.0.23.jar`, sha256: 'b26ee90507fecda8c6da6d3fdbeb8b2c99979ac8b8aa2459a4813e6bee7ae6e6', to: 'groovy.jar' },
      { url: `${MAVEN}/groovy-json/4.0.23/groovy-json-4.0.23.jar`, sha256: 'c38cb3e30fefa49768a424abc5cc6b7fe4ccde526996a75836fa0295a779a22b', to: 'json.jar' },
    ],
  },
  version: ['java', ['-cp', '{home}/groovy.jar', 'groovy.ui.GroovyMain', '--version'], /Groovy Version: (\d+\.\d+)/, 'Groovy'],
  file: 'main.groovy',
  run: ['java', ['-cp', '{home}/groovy.jar:{home}/json.jar:.', 'groovy.ui.GroovyMain', 'main.groovy']],
}
