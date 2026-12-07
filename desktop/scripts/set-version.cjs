// Sets the app's version (desktop/src-tauri/tauri.conf.json) before a build:
//   node desktop/scripts/set-version.cjs 1.0.42
// The workflow uses 1.0.<run number>, so every build is newer than the last.
const fs = require('fs')
const path = require('path')
const v = process.argv[2]
if (!/^\d+\.\d+\.\d+$/.test(v || '')) throw new Error(`Not a version: ${v}`)
const file = path.join(__dirname, '../src-tauri/tauri.conf.json')
const conf = JSON.parse(fs.readFileSync(file, 'utf8'))
conf.version = v
fs.writeFileSync(file, JSON.stringify(conf, null, 2) + '\n')
console.log(`version ${v}`)
