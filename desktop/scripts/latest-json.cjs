// Writes latest.json, the file installed apps read to update themselves
// (https://v2.tauri.app/plugin/updater/#static-json-file):
//   node desktop/scripts/latest-json.cjs <version> <download base url> <folder>
// The folder holds NexoraGuru.app.tar.gz(.sig) and NexoraGuru-setup.exe(.sig).
const fs = require('fs')
const path = require('path')
const [version, base, dir] = process.argv.slice(2)
const sig = (f) => fs.readFileSync(path.join(dir, f), 'utf8').trim()
const mac = { signature: sig('NexoraGuru.app.tar.gz.sig'), url: `${base}/NexoraGuru.app.tar.gz` }
const win = { signature: sig('NexoraGuru-setup.exe.sig'), url: `${base}/NexoraGuru-setup.exe` }
const doc = {
  version,
  notes: 'A new version of NexoraGuru.',
  pub_date: new Date().toISOString(),
  platforms: {
    // One Mac app holds both the Apple-chip and the Intel build.
    'darwin-aarch64': mac,
    'darwin-x86_64': mac,
    'windows-x86_64': win,
  },
}
process.stdout.write(JSON.stringify(doc, null, 2) + '\n')
