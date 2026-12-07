// Writes latest.json, the file installed apps read to update themselves
// (https://v2.tauri.app/plugin/updater/#static-json-file):
//   node desktop/scripts/latest-json.cjs <version> <download base url> <folder>
// The folder holds NexoraGuru.app.tar.gz(.sig) and/or NexoraGuru-setup.exe(.sig)
// (the update test in CI makes one for a single system).
const fs = require('fs')
const path = require('path')
const [version, base, dir] = process.argv.slice(2)
const has = (f) => fs.existsSync(path.join(dir, f))
const sig = (f) => fs.readFileSync(path.join(dir, f), 'utf8').trim()
const platforms = {}
if (has('NexoraGuru.app.tar.gz.sig')) {
  // One Mac app holds both the Apple-chip and the Intel build.
  const mac = { signature: sig('NexoraGuru.app.tar.gz.sig'), url: `${base}/NexoraGuru.app.tar.gz` }
  platforms['darwin-aarch64'] = mac
  platforms['darwin-x86_64'] = mac
}
if (has('NexoraGuru-setup.exe.sig')) {
  platforms['windows-x86_64'] = { signature: sig('NexoraGuru-setup.exe.sig'), url: `${base}/NexoraGuru-setup.exe` }
}
if (!Object.keys(platforms).length) throw new Error(`no signed update files in ${dir}`)
const doc = {
  version,
  notes: 'A new version of NexoraGuru.',
  pub_date: new Date().toISOString(),
  platforms,
}
process.stdout.write(JSON.stringify(doc, null, 2) + '\n')
