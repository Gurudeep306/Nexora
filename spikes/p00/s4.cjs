// S4 (throwaway): one HTTP/3 page load from Chromium (Playwright) with key logging, captured
// by tshark, then checked: does every QUIC packet decrypt? Repeated per target to see if it is reliable.
const { chromium } = require('playwright')
const { spawn, execFileSync } = require('child_process')
const fs = require('fs')
const TARGETS = ['cloudflare-quic.com', 'www.google.com']
const REPS = 3
const sh = (args) => execFileSync('tshark', args, { encoding: 'utf8', maxBuffer: 1 << 28 })
const count = (pcap, keys, filter) => { try { return sh(['-r', pcap, '-o', `tls.keylog_file:${keys}`, '-Y', filter, '-T', 'fields', '-e', 'frame.number']).split('\n').filter(Boolean).length } catch (e) { return 'filter failed: ' + String(e.stderr || e.message).split('\n')[0] } }
;(async () => {
  console.log(execFileSync('tshark', ['-v'], { encoding: 'utf8' }).split('\n')[0])
  const results = []
  for (const host of TARGETS) for (let rep = 1; rep <= REPS; rep++) {
    const tag = `${host}-${rep}`, pcap = `${process.cwd()}/out/${tag}.pcapng`, keys = `${process.cwd()}/out/${tag}.keys`
    const log = fs.openSync(`out/${tag}.tshark.log`, 'w')
    const cap = spawn('sudo', ['tshark', '-q', '-i', 'any', '-f', 'udp port 443', '-a', 'duration:30', '-w', pcap], { stdio: ['ignore', log, log] })
    const exited = new Promise((r) => cap.once('exit', (code) => r(code)))
    await new Promise((r) => setTimeout(r, 3000))
    const b = await chromium.launch({ env: { ...process.env, SSLKEYLOGFILE: keys }, args: ['--enable-quic', `--origin-to-force-quic-on=${host}:443`] })
    const p = await b.newPage()
    let proto = null, err = null
    try { await p.goto(`https://${host}/`, { waitUntil: 'load', timeout: 30000 }); proto = await p.evaluate(() => performance.getEntriesByType('navigation')[0].nextHopProtocol) } catch (e) { err = e.message.split('\n')[0] }
    await p.waitForTimeout(2000); await b.close()
    await new Promise((r) => setTimeout(r, 2000))
    const tsharkExit = await exited // the capture ends by itself after 30 s
    console.log(tag, 'tshark exit', tsharkExit, fs.readFileSync(`out/${tag}.tshark.log`, 'utf8').trim().slice(0, 400))
    if (fs.existsSync(pcap)) execFileSync('sudo', ['chmod', 'a+r', pcap])
    const r = { host, rep, nextHopProtocol: proto, err, keylogLines: fs.existsSync(keys) ? fs.readFileSync(keys, 'utf8').split('\n').filter(Boolean).length : 0 }
    if (fs.existsSync(pcap)) Object.assign(r, {
      quicPackets: count(pcap, keys, 'quic'),
      decryptionFailed: count(pcap, keys, 'quic.decryption_failed'),
      remainingPayload: count(pcap, keys, 'quic.remaining_payload'),
      withFrames: count(pcap, keys, 'quic.frame'),
      http3: count(pcap, keys, 'http3'),
      http3Headers: count(pcap, keys, 'http3.frame_type == 0x01'),
      withoutKeysFrames: count(pcap, '/dev/null', 'quic.frame'),
    })
    console.log(JSON.stringify(r)); results.push(r)
  }
  fs.writeFileSync('out/s4.json', JSON.stringify(results, null, 1))
})()
