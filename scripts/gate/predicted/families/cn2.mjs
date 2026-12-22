/* Computer Networks, part 2: HTTP, stop-and-wait, windows, delay, switching, routing, error detection, medium access. */
import { F, pool, R, k, tbl, range, sum, C, fx, bin, rawFig, T, graphFig, gridPts } from '../lib.mjs'
const s = 'cn'
const and = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const uniq = (xs) => [...new Set(xs)]
const near = (a, b = Math.round(a)) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b))
const up = (x) => Math.ceil(x - 1e-9)
const rate = (b) => (b >= 1e9 ? `${fx(b / 1e9, 3)} Gbps` : b >= 1e6 ? `${fx(b / 1e6, 3)} Mbps` : `${fx(b / 1e3, 3)} kbps`)
const DEC = R`(1 kbps $= 10^3$ bits per second, 1 Mbps $= 10^6$ bits per second, 1 ms $= 10^{-3}$ s)`
const n4 = (v) => fx(v, 4)
/** Integer when it is one, else with dp places. */
const num = (v, dp) => (near(v) ? Math.round(v) : { v, dp })

/* ── HTTP ── */
F({
  id: 'cn-http-rtt', s, tp: 'application', m: 2, w: 1.7, tpl: 'cn.http', tags: ['http', 'persistent connection', 'non-persistent', 'dns', 'delay'], basis: ['cse-2023-cs-42', 'cse-2024-1-cs-6', 'cse-2026-1-cs-9', 'cse-2020-cs-25'],
  gen(r) {
    const n = r.int(5, 16)
    const p = r.int(2, 6)
    const d = r.int(0, 3)
    const rt = r.int(3, 20) * 10
    const dr = r.pick([rt, r.int(1, 6) * 5])
    const M = {
      serial: ['non-persistent HTTP without parallel connections', 2 * (n + 1), `Each of the ${n + 1} files needs its own TCP connection (1 RTT) and one request with its reply (1 RTT): $2 \\times ${n + 1} = ${2 * (n + 1)}$ RTTs.`],
      par: [`non-persistent HTTP with at most ${p} parallel TCP connections for the images`, 2 + 2 * Math.ceil(n / p), `The base file takes 2 RTTs. The ${n} images are fetched in $\\lceil ${n} / ${p} \\rceil = ${Math.ceil(n / p)}$ rounds of 2 RTTs each: $2 + 2 \\times ${Math.ceil(n / p)} = ${2 + 2 * Math.ceil(n / p)}$ RTTs.`],
      pers: ['persistent HTTP without pipelining over a single TCP connection', 2 + n, `The connection is opened once. The base file takes 2 RTTs, and each image takes 1 RTT: $2 + ${n} = ${2 + n}$ RTTs.`],
      pipe: ['persistent HTTP with pipelining over a single TCP connection', 3, 'The connection is opened once. The base file takes 2 RTTs. Then all requests for the images are sent together, and all replies arrive after 1 RTT: $2 + 1 = 3$ RTTs.'],
    }
    const sim = (m) => {
      let t = 0
      for (let i = 0; i < d; i++) t += dr
      t += 2 * rt
      if (m === 'pers') for (let i = 0; i < n; i++) t += rt
      else if (m === 'pipe') t += rt
      else { const free = Array(m === 'par' ? p : 1).fill(t); for (let i = 0; i < n; i++) { const j = free.indexOf(Math.min(...free)); free[j] += 2 * rt } t = Math.max(...free) }
      return t
    }
    const T_ = (m) => d * dr + M[m][1] * rt
    const ks = Object.keys(M)
    const form = r.pick(['time', 'time', 'diff', 'msq'])
    const pre = `A browser opens a web page that consists of one base HTML file and ${n} images on the same web server. ${d ? `The IP address of the server is not cached, and the browser needs ${d} DNS ${d === 1 ? 'query, which takes' : 'queries one after the other, each taking'} ${dr} ms.` : 'The IP address of the server is already known, so no DNS query is needed.'} The round-trip time (RTT) between the browser and the web server is ${rt} ms. Opening a TCP connection takes one RTT, and the first request is sent directly after that. All files are so small that their transmission time is negligible, and closing a connection costs no time. The browser learns about the images only when the base file has arrived.`
    const common = { ap: 'Add up the DNS time, the time for the base file (one RTT for TCP and one for the request) and the time for the images. Only the last part depends on the kind of HTTP.', con: ['Persistent and non-persistent HTTP', 'Pipelining', 'Round-trip time'], pit: ['The base file must arrive before any image can be asked for, so its RTTs cannot overlap with those of the images.'] }
    const dns = ['DNS', d ? `${d} ${d === 1 ? 'query takes' : 'queries take'} $${d} \\times ${dr} = ${d * dr}$ ms.` : 'The address is known, so this part takes 0 ms.']
    if (form === 'msq') {
      const o = r.shuffle(ks).map((m) => {
        const ok = r.bool(0.5)
        const v = ok ? T_(m) : r.pick([T_(m) - rt, T_(m) + rt, ...(d ? [T_(m) - d * dr] : [])])
        return { m, ok, v }
      })
      if (!o.some((x) => x.ok)) { o[0].ok = true; o[0].v = T_(o[0].m) }
      return { ...common, t: `${pre} Let $t$ be the time from the start until all files have arrived. Which of the following statements is/are TRUE?`,
        msq: o.map((x) => [`$t = ${x.v}$ ms with ${M[x.m][0]}`, x.ok, `${M[x.m][2]} With DNS this gives ${T_(x.m)} ms.`]),
        st: [dns, ['RTTs for each kind of HTTP', o.map((x) => `- ${x.m === 'serial' ? 'Non-persistent, one at a time' : x.m === 'par' ? 'Non-persistent, parallel' : x.m === 'pers' ? 'Persistent, no pipelining' : 'Persistent, pipelining'}: ${M[x.m][2]}`).join('\n')], ['Times', o.map((x) => `- $${d * dr} + ${M[x.m][1]} \\times ${rt} = ${T_(x.m)}$ ms`).join('\n')]],
        chk: () => o.every((x) => (sim(x.m) === x.v) === x.ok) }
    }
    if (form === 'diff') {
      const [a, b] = r.sample(ks, 2).sort((x, y) => T_(y) - T_(x))
      if (T_(a) === T_(b)) return { mcq: null }
      return { ...common, t: `${pre} The page takes $t_1$ ms with ${M[a][0]} and $t_2$ ms with ${M[b][0]}. The value of $t_1 - t_2$ is ______.`, nat: T_(a) - T_(b),
        st: [['What is the same', 'The DNS time is the same in both cases, so it cancels in the difference.'], ['First kind', M[a][2]], ['Second kind', M[b][2]], ['Difference', `$(${M[a][1]} - ${M[b][1]}) \\times ${rt} = ${T_(a) - T_(b)}$ ms.`]], chk: () => sim(a) - sim(b) }
    }
    const m = r.pick(ks)
    return { ...common, t: `${pre} The browser uses ${M[m][0]}. The time in milliseconds from the start until all files have arrived is ______.`, nat: T_(m),
      st: [dns, ['TCP and HTTP', M[m][2]], ['Total', `$${d * dr} + ${M[m][1]} \\times ${rt} = ${T_(m)}$ ms.`]], chk: () => sim(m) }
  },
})
F({
  id: 'cn-http-order', s, tp: 'application', m: 1, w: 1.5, tpl: 'cn.http', tags: ['http', 'dns', 'tcp', 'persistent connection'], basis: ['cse-2024-1-cs-6', 'cse-2016-2-cs-25', 'cse-2014-2-cs-28', 'cse-2026-1-cs-9'],
  gen(r) {
    const [h1, h2] = r.pick([['www.shop.example', 'img.cdn.example'], ['news.example', 'pics.example'], ['www.college.example', 'files.example'], ['exam.example', 'static.example']])
    if (r.bool(0.45)) {
      const nh = r.int(2, 4)
      const cn = range(1, nh).map((i) => (i === 1 ? r.int(2, 6) : r.int(1, 6)))
      const tot = sum(cn)
      const pers = r.bool()
      const ask = r.pick(['tcp', 'tcp', 'dns', 'get'])
      const ans = { tcp: pers ? nh : tot + 1, dns: nh, get: tot + 1 }[ask]
      return {
        t: `A base HTML file is stored on server $S_1$. It refers to ${tot} images: ${and(cn.map((c, i) => `${c} on $S_${i + 1}$`))}. The servers have different host names. All caches are empty at the start, a host name is resolved only once with one DNS query, and nothing is lost. The browser uses ${pers ? 'persistent HTTP and at most one TCP connection to each server, which stays open until the page is complete' : 'non-persistent HTTP, so each TCP connection carries one request and one reply'}. The number of ${{ tcp: 'TCP connections opened', dns: 'DNS queries sent by the browser', get: 'HTTP GET requests sent' }[ask]} to load the complete page is ______.`,
        nat: ans,
        ap: 'Count each kind of message on its own: DNS queries go with host names, GET requests go with files, and TCP connections go with servers (persistent) or with files (non-persistent).',
        con: ['Persistent and non-persistent HTTP', 'DNS', 'TCP connection'],
        st: [['Files and servers', `There are ${tot} images and one base file, so ${tot + 1} files, on ${nh} servers.`], ['Count', { tcp: pers ? `One connection for each server is enough, because it stays open for all files of this server: **${nh}**.` : `Each file needs its own connection: $${tot} + 1 = ${tot + 1}$.`, dns: `One query for each host name: **${nh}**.`, get: `One GET request for each file: $${tot} + 1 = ${tot + 1}$.` }[ask]]],
        pit: ['Do not forget the base HTML file. It is also fetched with a GET request.'],
        chk: () => { const files = cn.flatMap((c, i) => Array(c).fill(i)); files.unshift(0); const open = new Set(); const names = new Set(); let tcp = 0; for (const f of files) { names.add(f); if (!pers || !open.has(f)) { tcp++; open.add(f) } } return { tcp, dns: names.size, get: files.length }[ask] },
      }
    }
    const other = r.bool(0.5)
    const pers = other || r.bool(0.5)
    const seq = other
      ? [[`DNS query for ${h1}`, 1], [`TCP SYN to ${h1}`, 2], [`HTTP GET for the base file to ${h1}`, 3], [`DNS query for ${h2}`, 4], [`TCP SYN to ${h2}`, 5], [`HTTP GET for the image to ${h2}`, 6]]
      : pers ? [[`DNS query for ${h1}`, 1], [`TCP SYN to ${h1}`, 2], ['HTTP GET for the base file', 3], ['HTTP GET for the image', 4]] : [[`DNS query for ${h1}`, 1], ['TCP SYN of the first connection', 2], ['HTTP GET for the base file', 3], ['TCP SYN of the second connection', 4], ['HTTP GET for the image', 5]]
    const use = other ? r.pick([[0, 1, 2, 3, 5], [1, 2, 3, 4], [0, 2, 3, 4, 5], [2, 3, 4, 5], [0, 1, 2, 4]]).map((i) => seq[i]) : seq
    const lab = r.shuffle(use)
    const RO = ['(i)', '(ii)', '(iii)', '(iv)', '(v)']
    const key = (q) => q.map((x) => RO[lab.indexOf(x)]).join(', ')
    const w = []
    const bad = (q) => { const i = q.findIndex((x, j) => j && x[1] < q[j - 1][1]); return `"${q[i - 1][0]}" cannot leave before "${q[i][0]}".` }
    let g = 0
    while (w.length < 3 && g++ < 300) { const q = [...use]; const i = r.int(0, q.length - 2); [q[i], q[i + 1]] = [q[i + 1], q[i]]; if (r.bool(0.4)) { const j = r.int(0, q.length - 2); [q[j], q[j + 1]] = [q[j + 1], q[j]] } if (key(q) !== key(use) && !w.some((x) => x[0] === key(q))) w.push([key(q), bad(q)]) }
    return {
      t: `A user opens a page of ${h1} in a browser. The base HTML file refers to one image, which is stored on ${other ? `another server, ${h2}` : 'the same server'}. ${other ? '' : pers ? 'The browser uses one persistent TCP connection. ' : 'The browser uses non-persistent HTTP. '}All caches are empty, nothing is lost, and the browser does not guess any address in advance. ${other ? 'Some of the' : 'The'} packets that leave the user's computer are listed below.\n\n${lab.map((x, i) => `${RO[i]} ${x[0]}`).join('\n\n')}\n\nWhich one of the following is their order in time, from the earliest to the latest?`,
      mcq: { c: [key(use), 'Name first, then connection, then request; the image is known only after the base file has arrived.'], w },
      ap: 'A connection needs an IP address, a request needs a connection, and the browser knows about the image only after it has read the base file.',
      con: ['DNS', 'TCP connection set-up', 'HTTP request'],
      st: [['Base file', `DNS gives the IP address of ${h1}. Then the TCP connection is opened with a SYN. Then the GET request for the base file is sent.`], ['Image', other ? `The base file names ${h2}, which has a different address. So a new DNS query, a new TCP connection and then the GET request follow.` : pers ? 'The image is on the same server and the connection is still open, so only a GET request follows.' : 'The connection is closed after one reply, so a second SYN comes before the GET request for the image. The address is known, so there is no new DNS query.'], ['Order', key(use)]],
      pit: ['The browser cannot ask for the image together with the base file, because it does not know yet that there is an image.'],
    }
  },
})

/* ── Stop-and-wait ── */
const PAIRS = [[0.5, 1], [0.25, 1 / 3], [0.2, 0.25], [0.4, 2 / 3], [0.6, 1.5], [0.75, 3], [0.8, 4]]
F({
  id: 'cn-sw-util', s, tp: 'datalink', m: 2, w: 1.3, tpl: 'cn.stopwait', tags: ['stop-and-wait', 'efficiency', 'propagation-delay', 'throughput'], basis: ['cse-2015-1-cs-53', 'cse-2016-1-cs-55', 'cse-2023-cs-7', 'cse-2025-2-cs-26'],
  gen(r) {
    for (;;) {
      const form = r.pick(['eff', 'size', 'thr', 'dist', 'time'])
      const Rt = r.pick([64e3, 128e3, 256e3, 1e6, 2e6, 4e6, 5e6, 10e6])
      const L = r.pick([125, 250, 500, 1000, 1250, 1500, 2000])
      const km = r.pick([20, 50, 100, 200, 400, 600, 1000, 2000, 3000])
      const A = form === 'eff' || form === 'thr' ? r.pick([0, 0, 25, 50, 100]) : 0
      const Tt = (L * 8 * 1000) / Rt
      const Tp = km / 200
      const Ta = (A * 8 * 1000) / Rt
      const cyc = Tt + 2 * Tp + Ta
      const link = `a link of ${km} km with a bit rate of ${rate(Rt)}`
      const sp = 'Signals travel at $2 \\times 10^8$ m/s.'
      const ack = A ? `Acknowledgements have ${A} bytes and are sent at the same bit rate.` : 'The transmission time of acknowledgements is negligible.'
      const rest = `Processing times are negligible, and nothing is lost. ${DEC}`
      const com = { con: ['Stop-and-wait', 'Transmission and propagation time', 'Link utilisation'], ap: 'In each cycle the sender transmits one frame and then waits until the acknowledgement is back. Compare the useful time of the cycle with its whole length.', pit: ['The propagation time counts twice, once for the frame and once for the acknowledgement.'] }
      const S1 = ['Times', `$T_t = \\frac{${L} \\times 8}{${rate(Rt).replace(' ', '\\text{ ')}}} = ${n4(Tt)}$ ms and $T_p = \\frac{${km} \\times 10^3}{2 \\times 10^8}$ s $= ${n4(Tp)}$ ms.${A ? ` The acknowledgement takes $T_a = ${n4(Ta)}$ ms.` : ''}`]
      const S2 = ['One cycle', `$T_t + 2T_p${A ? ' + T_a' : ''} = ${n4(Tt)} + ${n4(2 * Tp)}${A ? ` + ${n4(Ta)}` : ''} = ${n4(cyc)}$ ms.`]
      if (form === 'eff') {
        const e = (100 * Tt) / cyc
        if (e < 5 || e > 95) continue
        return { ...com, t: `A sender uses the stop-and-wait protocol on ${link}. ${sp} Each frame has ${L} bytes. ${ack} ${rest} The link utilisation of the sender in percent is ______.`, nat: num(e, 2), st: [S1, S2, ['Utilisation', `$\\frac{T_t}{\\text{cycle}} = \\frac{${n4(Tt)}}{${n4(cyc)}} = ${fx(e, 2)}\\%$.`]], chk: () => (100 * L * 8) / (L * 8 + A * 8 + (2 * km * 1e3 * Rt) / 2e8) }
      }
      if (form === 'thr') {
        const v = (L * 8) / cyc
        if (v * 1000 > 0.95 * Rt || v < 5) continue
        return { ...com, t: `Frames of ${L} bytes are sent with the stop-and-wait protocol over ${link}. ${sp} ${ack} ${rest} The throughput in kbps that the sender can reach is ______.`, nat: num(v, 2), st: [S1, S2, ['Throughput', `One frame of $${L * 8}$ bits is delivered in each cycle: $\\frac{${L * 8}}{${n4(cyc)}}$ bits per ms $= ${fx(v, 2)}$ kbps.`]], chk: () => { let t = 0; for (let i = 0; i < 50; i++) t += Tt + Tp + Ta + Tp; return (50 * L * 8) / t } }
      }
      if (form === 'time') {
        const n = r.int(5, 60)
        const v = n * cyc
        if (Tt > 8 * Tp || Tp > 20 * Tt) continue
        return { ...com, t: `A file of ${n * L} bytes is sent in frames that carry ${L} bytes of the file each, with the stop-and-wait protocol, over ${link}. ${sp} Frame headers and the transmission time of acknowledgements are negligible. ${rest} The time in milliseconds from the start until the sender has received the last acknowledgement is ______.`, nat: num(v, 2), st: [['Frames', `$${n * L} / ${L} = ${n}$ frames are needed.`], S1, S2, ['Total', `$${n} \\times ${n4(cyc)} = ${fx(v, 2)}$ ms.`]], chk: () => { let t = 0; for (let b = n * L; b > 0; b -= L) t += Tt + 2 * Tp; return t } }
      }
      const [e, f] = r.pick(PAIRS)
      if (form === 'size') {
        const bits = Rt * ((2 * Tp) / 1000) * f
        if (!near(bits) || !near(bits / 8) || bits / 8 < 20 || bits / 8 > 1e6) continue
        return { ...com, t: `The stop-and-wait protocol is used on ${link}. ${sp} ${ack} ${rest} The smallest frame size in bytes for which the link utilisation is at least ${fx(e * 100)}% is ______.`, nat: Math.round(bits / 8), st: [['Propagation time', `$T_p = \\frac{${km} \\times 10^3}{2 \\times 10^8}$ s $= ${n4(Tp)}$ ms, so $2T_p = ${n4(2 * Tp)}$ ms.`], ['Condition', `$\\frac{T_t}{T_t + 2T_p} \\ge ${e}$ gives $T_t \\ge \\frac{${e}}{${fx(1 - e)}} \\times 2T_p = ${n4(2 * Tp * f)}$ ms.`], ['Frame size', `$${rate(Rt).replace(' ', '\\text{ ')}} \\times ${n4(2 * Tp * f)}$ ms $= ${Math.round(bits)}$ bits $= ${Math.round(bits / 8)}$ bytes.`]],
          chk: () => { const ok = (b) => { const t = (b * 8 * 1000) / Rt; return t / (t + 2 * Tp) >= e - 1e-9 }; let lo = 1, hi = 4e6; while (lo < hi) { const m = (lo + hi) >> 1; if (ok(m)) hi = m; else lo = m + 1 } return lo } }
      }
      const tp = Tt / f / 2
      const kmx = tp * 200
      if (!near(kmx) || kmx < 5 || kmx > 6000) continue
      return { ...com, t: `The stop-and-wait protocol is used with frames of ${L} bytes on a link with a bit rate of ${rate(Rt)}. ${sp} ${ack} ${rest} The largest length of the link in kilometres for which the link utilisation is at least ${fx(e * 100)}% is ______.`, nat: Math.round(kmx), st: [['Transmission time', `$T_t = \\frac{${L} \\times 8}{${rate(Rt).replace(' ', '\\text{ ')}}} = ${n4(Tt)}$ ms.`], ['Condition', `$\\frac{T_t}{T_t + 2T_p} \\ge ${e}$ gives $2T_p \\le \\frac{${fx(1 - e)}}{${e}} \\times T_t = ${n4(2 * tp)}$ ms, so $T_p \\le ${n4(tp)}$ ms.`], ['Length', `$${n4(tp)} \\times 10^{-3} \\times 2 \\times 10^8 = ${Math.round(kmx) * 1000}$ m $= ${Math.round(kmx)}$ km.`]], chk: () => { let x = 0; while (Tt / (Tt + (2 * (x + 1)) / 200) >= e - 1e-9) x++; return x } }
    }
  },
})
F({
  id: 'cn-sw-loss', s, tp: 'datalink', m: 2, w: 1, lv: 3, tpl: 'cn.stopwait', tags: ['stop-and-wait', 'retransmission', 'timeout', 'probability'], basis: ['cse-2016-1-cs-55', 'cse-2015-1-cs-53', 'cse-2017-1-cs-45'],
  gen(r) {
    for (;;) {
      const p = r.pick([0, 0.1, 0.2, 0.25, 0.4, 0.5])
      const q = r.pick([0, 0, 0.1, 0.2, 0.5])
      if (!p && !q) continue
      const ok = (1 - p) * (1 - q)
      const Tt = r.int(1, 10)
      const Tp = r.int(2, 30)
      const To = 2 * Tp + r.int(1, 8) * 5
      const n = r.int(2, 30) * 10
      const E = 1 / ok
      const form = r.pick(['tx', 'time', 'time', 'prob'])
      const good = Tt + 2 * Tp
      const per = (E - 1) * (Tt + To) + good
      const j = r.int(2, 3)
      const v = { tx: n * E, time: per, prob: (1 - ok) ** (j - 1) * ok }[form]
      if (form === 'prob' && v < 0.02) continue
      const lossy = `${p ? `Each transmission of a frame is lost with probability ${p}` : 'Frames are never lost'}${q ? `${p ? ', and each' : ', but each'} acknowledgement is lost with probability ${q}` : `${p ? ', and' : ', and'} acknowledgements are never lost`}. All losses are independent.`
      return {
        t: `The stop-and-wait protocol runs over a lossy link. ${lossy} ${form === 'time' ? `The transmission time of a frame is ${Tt} ms, the propagation time is ${Tp} ms in each direction, and the transmission time of an acknowledgement is negligible. The sender starts a timer when it has finished sending the frame. If no acknowledgement has arrived after ${To} ms, it sends the frame again. The expected time in milliseconds from the start of the first transmission of a frame until its acknowledgement is received is` : form === 'tx' ? `The sender repeats a frame until it receives an acknowledgement. The expected total number of frame transmissions for ${n} different frames is` : `The sender repeats a frame until it receives an acknowledgement. The probability that exactly ${j} transmissions are needed for a given frame is`} ______.`,
        nat: num(v, form === 'prob' ? 3 : 2),
        ap: 'An attempt succeeds only if both the frame and its acknowledgement arrive. The number of attempts then has a geometric distribution.',
        con: ['Stop-and-wait', 'Geometric distribution', 'Timeout and retransmission'],
        st: [['One attempt', `It succeeds with probability $${fx(1 - p)} \\times ${fx(1 - q)} = ${fx(ok, 4)}$.`], ...(form === 'prob' ? [['Exactly this many attempts', `${j - 1 === 1 ? 'The first attempt fails' : 'The first two attempts fail'} and the next one succeeds: $${fx(1 - ok, 4)}${j === 3 ? '^2' : ''} \\times ${fx(ok, 4)} = ${fx(v, 4)}$.`]] : [['Expected number of attempts', `$\\frac{1}{${fx(ok, 4)}} = ${fx(E, 4)}$ for each frame.`], form === 'tx' ? ['All frames', `$${n} \\times ${fx(E, 4)} = ${fx(v, 2)}$ transmissions.`] : ['Expected time', `Each failed attempt costs $${Tt} + ${To} = ${Tt + To}$ ms. The last attempt costs $${Tt} + 2 \\times ${Tp} = ${good}$ ms. There are $${fx(E, 4)} - 1$ failed attempts on average: $${fx(E - 1, 4)} \\times ${Tt + To} + ${good} = ${fx(v, 2)}$ ms.`]])],
        pit: ['A lost acknowledgement also leads to a retransmission, because the sender cannot tell the two cases apart.'],
        chk: () => { let e = 0; let pr = 1; let c = 0; for (let i = 1; i < 2000; i++) { e += pr * ok * (form === 'time' ? (i - 1) * (Tt + To) + good : i); if (i === j) c = pr * ok; pr *= 1 - ok } return form === 'prob' ? c : form === 'tx' ? n * e : e },
      }
    }
  },
})

/* ── Sliding window ── */
const winLink = (r) => {
  const Rt = r.pick([128e3, 256e3, 1e6, 2e6, 4e6, 5e6, 10e6, 20e6, 50e6, 100e6])
  const L = r.pick([125, 250, 500, 1000, 1250, 2000])
  const Tp = r.pick([2, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 80, 250])
  return { Rt, L, Tp, Tt: (L * 8 * 1000) / Rt }
}
const NM = { gbn: 'Go-Back-N', sr: 'Selective Repeat' }
F({
  id: 'cn-win-bits', s, tp: 'datalink', m: 2, w: 1.1, tpl: 'cn.window', tags: ['sliding-window', 'sequence-numbers', 'go-back-n', 'selective-repeat'], basis: ['cse-2021-1-cs-49', 'cse-2016-2-cs-55', 'cse-2026-1-cs-35', 'cse-2026-2-cs-55'],
  gen(r) {
    for (;;) {
      const { Rt, L, Tp, Tt } = winLink(r)
      const x = 1 + (2 * Tp) / Tt
      const N = up(x)
      if (N < 5 || N > 3000) continue
      const b = { gbn: up(Math.log2(N + 1)), sr: up(Math.log2(2 * N)) }
      const form = r.pick(['gbn', 'sr', 'both', 'win'])
      const ans = { ...b, both: b.gbn + b.sr, win: N }[form]
      const pr = `Frames of ${L} bytes are sent over a full-duplex link with a bit rate of ${rate(Rt)} and a one-way propagation time of ${Tp} ms. The transmission time of acknowledgements and all processing times are negligible, every frame is acknowledged on its own as soon as it has arrived, and nothing is lost.`
      return {
        t: `${pr} The sender should be able to send without a pause. ${{ gbn: `With the Go-Back-N protocol, the smallest number of bits needed for the sequence number is`, sr: 'With the Selective Repeat protocol and equal window sizes at the sender and the receiver, the smallest number of bits needed for the sequence number is', both: 'Let $x$ be the smallest number of sequence number bits with Go-Back-N, and $y$ the smallest number with Selective Repeat (equal window sizes at the sender and the receiver). The value of $x + y$ is', win: 'The smallest sender window size (in frames) for this is' }[form]} ______. ${DEC}`.replace(/ ______\. (\(1 kbps.*\))$/, ' ______.'),
        nat: ans,
        ap: 'The window must cover the time until the first acknowledgement is back: one transmission time plus two propagation times. Then find how many different sequence numbers the protocol needs for this window.',
        con: ['Sliding window', 'Go-Back-N and Selective Repeat', 'Sequence number bits'],
        st: [['Window size', `$T_t = \\frac{${L} \\times 8}{${rate(Rt).replace(' ', '\\text{ ')}}} = ${n4(Tt)}$ ms. The first acknowledgement is back after $T_t + 2T_p = ${n4(Tt + 2 * Tp)}$ ms. In this time $${n4(Tt + 2 * Tp)} / ${n4(Tt)} = ${fx(x, 3)}$ frames can be sent, so the window must have $W = ${N}$ frames.`],
          ...(form === 'win' ? [['Result', `With $W = ${N}$ the sender never has to stop. With $W = ${N - 1}$ it would have to wait in each round.`]] : [
            ...(form !== 'sr' ? [['Go-Back-N', `The receiver window is 1, so $W + 1 = ${N + 1}$ sequence numbers are needed: $\\lceil \\log_2 ${N + 1} \\rceil = ${b.gbn}$ bits.`]] : []),
            ...(form !== 'gbn' ? [['Selective Repeat', `Both windows have size $W$, so $2W = ${2 * N}$ sequence numbers are needed: $\\lceil \\log_2 ${2 * N} \\rceil = ${b.sr}$ bits.`]] : []),
            ...(form === 'both' ? [['Sum', `$${b.gbn} + ${b.sr} = ${ans}$.`]] : [])])],
        pit: ['Go-Back-N needs $W + 1$ sequence numbers and Selective Repeat needs $2W$. With only $W$ numbers a repeated frame could be taken for a new one.'],
        chk: () => {
          // Smallest W for which the sender is never idle, by simulation of the first rounds.
          let w = 1
          for (;; w++) { const s_ = []; for (let i = 0; i <= w; i++) s_[i] = Math.max(i ? s_[i - 1] + Tt : 0, i >= w ? s_[i - w] + Tt + 2 * Tp : 0); if (s_[w] <= w * Tt + 1e-7) break }
          const bits = (n) => { let q = 0; while (2 ** q < n) q++; return q }
          return { win: w, gbn: bits(w + 1), sr: bits(2 * w), both: bits(w + 1) + bits(2 * w) }[form]
        },
      }
    }
  },
})
F({
  id: 'cn-win-util', s, tp: 'datalink', m: 2, w: 0.9, tpl: 'cn.window', tags: ['sliding-window', 'utilization', 'throughput', 'window-size'], basis: ['cse-2015-3-cs-28', 'cse-2014-1-cs-28', 'cse-2026-2-cs-55', 'cse-2009-cs-58'],
  gen(r) {
    for (;;) {
      const { Rt, L, Tp, Tt } = winLink(r)
      const x = 1 + (2 * Tp) / Tt
      const kb = r.int(2, 7)
      const pr = r.pick(['gbn', 'sr'])
      const W = pr === 'gbn' ? 2 ** kb - 1 : 2 ** (kb - 1)
      if (W / x > 0.97 || W / x < 0.04) continue
      const form = r.pick(['util', 'thr', 'gain'])
      const W2 = pr === 'gbn' ? 2 ** (kb + 1) - 1 : 2 ** kb
      if (form === 'gain' && W2 / x > 1) continue
      const U = W / x
      const v = { util: 100 * U, thr: (U * Rt) / 1e3, gain: 100 * (W2 / x - U) }[form]
      const cyc = Tt + 2 * Tp
      return {
        t: `A sender uses the ${NM[pr]} protocol with ${kb}-bit sequence numbers and the largest window size that is allowed${pr === 'sr' ? ' (the receiver window has the same size)' : ''}. Each frame has ${L} bytes, the bit rate is ${rate(Rt)}, and the one-way propagation time is ${Tp} ms. Acknowledgements take no transmission time, and nothing is lost. ${{ util: 'The link utilisation in percent is', thr: 'The throughput in kbps is', gain: `By how many percentage points does the link utilisation grow if ${kb + 1}-bit sequence numbers and again the largest window size are used? The answer is` }[form]} ______.`,
        nat: num(v, 2),
        ap: 'Find the largest window from the number of sequence number bits. The sender sends one window of frames in each cycle of one transmission time plus two propagation times.',
        con: [`${NM[pr]}`, 'Window size', 'Link utilisation'],
        st: [['Window size', pr === 'gbn' ? `Go-Back-N allows $W = 2^{${kb}} - 1 = ${W}$.` : `Selective Repeat allows $W = 2^{${kb}} / 2 = ${W}$.`], ['Cycle', `$T_t = ${n4(Tt)}$ ms, and the first acknowledgement is back after $T_t + 2T_p = ${n4(cyc)}$ ms.`],
          ['Utilisation', `The sender is busy for $${W} \\times ${n4(Tt)} = ${n4(W * Tt)}$ ms in each cycle: $\\frac{${n4(W * Tt)}}{${n4(cyc)}} = ${fx(U, 4)}$.`],
          ...(form === 'util' ? [['Result', `This is ${fx(v, 2)}%.`]] : form === 'thr' ? [['Throughput', `$${fx(U, 4)} \\times ${rate(Rt)}$`.replace(/ ([kM]bps)\$/, '$ $1') + ` $= ${fx(v, 2)}$ kbps.`]] : [['With one more bit', `The window grows to ${W2}, and the utilisation to $\\frac{${n4(W2 * Tt)}}{${n4(cyc)}} = ${fx(W2 / x, 4)}$. The difference is ${fx(v, 2)} percentage points.`]])],
        pit: ['The largest window is $2^k - 1$ in Go-Back-N but only $2^{k-1}$ in Selective Repeat.'],
        chk: () => {
          const u = (w) => { const s_ = []; const n = w * 40; for (let i = 0; i <= n; i++) s_[i] = Math.max(i ? s_[i - 1] + Tt : 0, i >= w ? s_[i - w] + Tt + 2 * Tp : 0); return (n * Tt) / s_[n] }
          return { util: 100 * u(W), thr: u(W) * Rt / 1e3, gain: 100 * (u(W2) - u(W)) }[form]
        },
      }
    }
  },
})
F({
  id: 'cn-arq-loss', s, tp: 'datalink', m: 2, w: 0.8, lv: 3, tpl: 'cn.window', tags: ['go-back-n', 'selective-repeat', 'retransmission', 'sliding-window'], basis: ['cse-2016-2-cs-55', 'cse-2009-cs-57', 'cse-2026-2-cs-55'],
  gen(r) {
    for (;;) {
      const n = r.int(8, 16)
      const w = r.int(3, 5)
      const e = r.int(w + 1, 8)
      const form = r.pick(['gbn', 'gbn', 'sr', 'diff'])
      // Go-Back-N: a lost frame costs itself and the frames of the window that follow it.
      const g = []
      let next = 1
      while (next <= n && g.length < 200) {
        g.push(next)
        if (g.length % e === 0) { for (let j = next + 1; j < next + w && j <= n; j++) g.push(j); continue }
        next++
      }
      let S = n
      while (S - Math.floor(S / e) < n) S++
      if (g.length >= 200 || g.length > 45 || Math.floor(g.length / e) < 2) continue
      // The rule must stay clear: no loss inside the frames that are thrown away.
      let clean = true
      { let i = 0; let nx = 1; while (nx <= n) { i++; if (i % e === 0) { const c = Math.min(w - 1, n - nx); for (let j = 1; j <= c; j++) if ((i + j) % e === 0) clean = false; i += c } else nx++ } }
      if (!clean) continue
      const ans = { gbn: g.length, sr: S, diff: g.length - S }[form]
      const gT = `When a frame is lost, the sender has already sent the frames that follow it in the window (${w - 1} frames, or fewer if there are not so many left). The receiver throws them away, and the sender goes back to the lost frame.`
      const sT = 'Only the lost frame is sent again.'
      return {
        t: `A sender has ${n} frames, numbered 1 to ${n}, for a receiver. The sender window has ${w} frames. Every ${e}th transmission on the link is lost, counting all transmissions (new and repeated ones). Acknowledgements are never lost. ${form === 'gbn' ? `The Go-Back-N protocol is used. ${gT}` : form === 'sr' ? `The Selective Repeat protocol is used. ${sT}` : `With Go-Back-N the following holds. ${gT} With Selective Repeat, only the lost frame is sent again.`} ${form === 'diff' ? 'The number of transmissions that Selective Repeat saves compared with Go-Back-N until all frames are delivered is' : 'The total number of transmissions until all frames are delivered is'} ______.`,
        nat: ans,
        ap: 'Write the transmissions in a row and mark every lost position. In Go-Back-N the row restarts at the lost frame after the rest of the window; in Selective Repeat each loss costs one extra transmission.',
        con: ['Go-Back-N', 'Selective Repeat', 'Retransmission'],
        st: [...(form !== 'sr' ? [['Go-Back-N', `The frames are sent in this order (× marks a lost transmission):\n\n${g.map((x, i) => `${x}${(i + 1) % e === 0 ? '×' : ''}`).join(', ')}\n\nThis is ${g.length} transmissions.`]] : []), ...(form !== 'gbn' ? [['Selective Repeat', `Of $t$ transmissions, $\\lfloor t / ${e} \\rfloor$ are lost. We need $t - \\lfloor t / ${e} \\rfloor = ${n}$, and the smallest such $t$ is ${S}: $${S} - ${Math.floor(S / e)} = ${n}$.`]] : []), ['Result', form === 'diff' ? `$${g.length} - ${S} = ${ans}$.` : `The total is **${ans}** transmissions.`]],
        pit: ['The repeated transmissions are counted as well, so they can move the position of the next loss.'],
        chk: () => {
          let i = 0
          let have = 0
          while (have < n) { i++; if (i % e) have++; else i += Math.min(w - 1, n - have - 1) }
          const got = new Set()
          let c = 0
          const Q = range(1, n)
          while (Q.length) { c++; const f = Q.shift(); if (c % e) got.add(f); else Q.push(f) }
          return { gbn: i, sr: c, diff: i - c }[form]
        },
      }
    }
  },
})

/* ── Delay and switching ── */
function lineFig(names, labels, title) {
  const gap = 130
  const o = names.map((n, i) => { const x = 45 + i * gap; const h = i === 0 || i === names.length - 1; return (h ? `<rect x="${x - 24}" y="33" width="48" height="44"/>` : `<circle cx="${x}" cy="55" r="22"/>`) + T(x, 60, n) + (i ? `<line x1="${x - gap + (i === 1 ? 24 : 22)}" y1="55" x2="${x - (h ? 24 : 22)}" y2="55"/>` + labels[i - 1].map((l, z) => T(x - gap / 2, z ? 88 : 24, l, 'font-size="13"')).join('') : '') })
  return rawFig(90 + gap * (names.length - 1), 104, title, o.join('\n'))
}
F({
  id: 'cn-saf-time', s, tp: 'layering', m: 2, w: 1.4, tpl: 'cn.delay', tags: ['store-and-forward', 'packet-switching', 'transmission-delay', 'propagation-delay'], basis: ['cse-2014-2-cs-26', 'cse-2012-cs-44', 'cse-2022-cs-49', 'cse-2024-1-cs-26'],
  gen(r) {
    for (;;) {
      const h = r.pick([2, 3, 3, 4])
      const L = r.pick([250, 500, 1000, 1250, 1500, 2000])
      const eq = r.bool(0.4)
      const R0 = r.pick([1e6, 2e6, 4e6, 5e6, 10e6])
      const Rt = range(1, h).map(() => (eq ? R0 : r.pick([1e6, 2e6, 4e6, 5e6, 8e6, 10e6])))
      const d0 = r.int(1, 10)
      const d = range(1, h).map(() => (eq ? d0 : r.int(1, 12)))
      const n = r.pick([r.int(3, 12), r.int(10, 60), r.int(10, 60)])
      const t = Rt.map((x) => (L * 8 * 1000) / x)
      if (t.some((x) => !near(x * 100)) || (!eq && uniq(Rt).length < 2)) continue
      const slow = Math.max(...t)
      const v = sum(t) + sum(d) + (n - 1) * slow
      const nm = ['A', ...range(1, h - 1).map((i) => `R${i}`), 'B']
      return {
        t: `Host A sends ${n === 1 ? `one packet of ${L} bytes` : `${n} packets of ${L} bytes each, one directly after the other,`} to host B over ${h} links along the path in the figure. Each link is labelled with its bit rate and its one-way propagation time. The routers use store-and-forward: a router starts to send a packet only after it has received the whole packet. Processing times are negligible, there is no other traffic, buffers are large enough and nothing is lost. The time in milliseconds from the start of the first transmission at A until B has received the ${n === 1 ? 'whole packet' : 'last packet completely'} is ______.`,
        nat: num(v, 2),
        fig: lineFig(nm, Rt.map((x, i) => [rate(x), `${d[i]} ms`]), `Path from A to B with ${h} links and ${h - 1} router${h > 2 ? 's' : ''}`),
        ap: 'Follow the first packet over all links: transmission plus propagation on each. Each further packet arrives one transmission time of the slowest link later.',
        con: ['Store-and-forward', 'Transmission and propagation delay', 'Bottleneck link'],
        st: [['Transmission times', Rt.map((x, i) => `- Link ${i + 1}: $\\frac{${L} \\times 8}{${rate(x).replace(' ', '\\text{ ')}}} = ${n4(t[i])}$ ms`).join('\n')], ['First packet', `$(${t.map(n4).join(' + ')}) + (${d.join(' + ')}) = ${n4(sum(t) + sum(d))}$ ms.`],
          n === 1 ? ['Result', `The packet has arrived after ${n4(v)} ms.`] : ['Other packets', `On the slowest link a packet takes ${n4(slow)} ms, so the packets arrive at B at intervals of ${n4(slow)} ms. The last one arrives $${n - 1} \\times ${n4(slow)} = ${n4((n - 1) * slow)}$ ms after the first one: $${n4(sum(t) + sum(d))} + ${n4((n - 1) * slow)} = ${n4(v)}$ ms.`]],
        pit: ['The packets overlap in time on different links (pipelining). Multiplying the time of one packet by the number of packets is wrong.'],
        chk: () => { const free = Array(h).fill(0); let last = 0; for (let i = 0; i < n; i++) { let at = 0; for (let j = 0; j < h; j++) { const go = Math.max(at, free[j]); free[j] = go + t[j]; at = go + t[j] + d[j] } last = at } return last },
      }
    }
  },
})
const BEST = (() => {
  const out = []
  for (const h of [2, 3, 4, 5, 6, 9, 10]) for (const H of [10, 20, 25, 30, 40, 50, 60, 80, 100]) for (let x = 50; x <= 1500; x += 10) { const M = (x * x * (h - 1)) / H; if (Number.isInteger(M) && M % x === 0 && M / x >= 5 && M / x <= 200) out.push([h, H, x, M]) }
  return out
})()
F({
  id: 'cn-best-packet', s, tp: 'layering', m: 2, w: 1.2, lv: 3, tpl: 'cn.delay', tags: ['optimum-packet-size', 'packet-switching', 'store-and-forward', 'pipelining'], basis: ['cse-2015-3-cs-36', 'cse-2014-2-cs-26', 'cse-2012-cs-44'],
  gen(r) {
    const [h, H, x, M] = r.pick(BEST)
    const f = (y, m = M / y) => (y + H) * (m + h - 1)
    const Rt = r.pick([1e6, 2e6, 4e6, 10e6])
    const form = r.pick(['x', 'x', 'n', 'time', 'gain'])
    const ms = (b) => (b * 8 * 1000) / Rt
    const v = { x, n: M / x, time: ms(f(x)), gain: ms(f(M) - f(x)) }[form]
    const where = `over a path of ${h} links with ${h - 1} store-and-forward router${h > 2 ? 's' : ''}. All links have a bit rate of ${rate(Rt)}, and propagation and processing times are negligible.`
    return {
      t: `A message of ${M} bytes is sent ${where} The message is cut into packets that carry the same number of data bytes, and each packet also has a header of ${H} bytes. ${{ x: 'The number of data bytes in each packet for which the whole message arrives as early as possible is', n: 'The number of packets for which the whole message arrives as early as possible is', time: 'If the number of data bytes per packet is chosen so that the whole message arrives as early as possible, the time in milliseconds from the start until the last packet has arrived is', gain: 'Let $t_1$ be the time until the whole message has arrived if it is sent as one packet, and $t_2$ the shortest possible time over all packet sizes. The value of $t_1 - t_2$ in milliseconds is' }[form]} ______.`,
      nat: num(v, 2),
      ap: 'Write the total time as a function of the data size x of a packet. Small packets waste time on headers, and large packets lose the overlap between the links. Set the derivative to zero.',
      con: ['Store-and-forward', 'Optimal packet size', 'Header overhead'],
      st: [['Total time', `With $x$ data bytes in each packet there are $n = \\frac{${M}}{x}$ packets of $x + ${H}$ bytes. The first packet needs ${h} transmissions, and each other packet arrives one transmission later. So the time is that of $(x + ${H})(\\frac{${M}}{x} + ${h - 1})$ bytes on one link.`],
        ['Minimum', `$(x + ${H})(\\frac{${M}}{x} + ${h - 1}) = ${M} + ${H * (h - 1)} + ${h === 2 ? '' : h - 1}x + \\frac{${H * M}}{x}$. The derivative is zero for $x^2 = \\frac{${H} \\times ${M}}{${h - 1}} = ${x * x}$, so $x = ${x}$, and $n = ${M} / ${x} = ${M / x}$.`],
        ...(form === 'x' || form === 'n' ? [['Check', `This gives $${x + H} \\times ${M / x + h - 1} = ${f(x)}$ byte times. ${M % (2 * x) === 0 ? `With packets of twice this size it would be $${2 * x + H} \\times ${M / 2 / x + h - 1} = ${f(2 * x)}$.` : `A single packet would need $${M + H} \\times ${h} = ${f(M)}$.`}`]] : [['Shortest time', `$${x + H} \\times ${M / x + h - 1} = ${f(x)}$ bytes $= ${f(x) * 8}$ bits, which take ${n4(ms(f(x)))} ms at ${rate(Rt)}.`]]),
        ...(form === 'gain' ? [['One packet', `$${M + H} \\times ${h} = ${f(M)}$ bytes take ${n4(ms(f(M)))} ms. The difference is ${n4(v)} ms.`]] : [])],
      pit: ['With $h$ links the first packet needs $h$ transmissions, so the extra term is $h - 1$, not $h$.'],
      chk: () => { let b = null; for (let y = 1; y <= M; y++) if (M % y === 0) { const free = Array(h).fill(0); let last = 0; const m = M / y; if (m > 2000) continue; for (let i = 0; i < m; i++) { let at = 0; for (let j = 0; j < h; j++) { at = Math.max(at, free[j]) + y + H; free[j] = at } last = at } if (!b || last < b[1]) b = [y, last] } return { x: b[0], n: M / b[0], time: ms(b[1]), gain: ms((M + H) * h - b[1]) }[form] },
    }
  },
})
pool({
  id: 'cn-pool-switch', s, tp: 'layering', m: 1, w: 0.8, tpl: 'cn.delay', tags: ['packet-switching', 'circuit-switching', 'store-and-forward', 'delay'], basis: ['cse-2014-2-cs-26', 'cse-2026-2-cs-11', 'cse-2017-2-cs-35'],
  stem: 'Which of the following statements about circuit switching, datagram packet switching and virtual-circuit packet switching is/are TRUE?',
  idea: 'Circuit switching reserves a fixed share of each link. A virtual circuit fixes the path at set-up and uses short labels. Datagrams carry the full destination address and are forwarded one by one.',
  items: [
    ['In circuit switching, the reserved capacity of a link is wasted while the user of the circuit sends nothing.', true, 'The share belongs to this circuit alone, so no one else can use it.'],
    ['In a datagram network, two packets of the same flow may take different paths.', true, 'Each router forwards each packet on its own, and its forwarding table can change in between.'],
    ['In a virtual-circuit network, all packets of one connection follow the same path as long as the circuit exists.', true, 'The path is fixed when the circuit is set up.'],
    ['In a virtual-circuit network, routers keep an entry for each circuit that passes through them.', true, 'The entry maps an incoming link and label to an outgoing link and label.'],
    ['A datagram router must keep state for each connection that passes through it.', false, 'It keeps only a forwarding table for destination prefixes.'],
    ['A virtual-circuit identifier must be the same on all links of the path.', false, 'It has a meaning only on one link, and each router may replace it.'],
    ['In a datagram network every packet carries the full destination address.', true, 'The router needs it to look up the outgoing link.'],
    ['Datagram networks need a set-up phase before the first data packet can be sent.', false, 'A packet can be sent at any time. Set-up is needed for circuits and virtual circuits.'],
    ['With packet switching, the sum of the peak rates of all users of a link may be larger than the bit rate of the link.', true, 'This is statistical multiplexing: it is unlikely that all of them send at the same time.'],
    ['In circuit switching, data can be delayed in queues at the switches because of the traffic of other circuits.', false, 'Each circuit has its own reserved capacity, so there is no queueing behind the data of others.'],
    ['If a router on the path fails, all virtual circuits through it are broken, while later datagrams can be sent around it.', true, 'The state of the circuits is lost with the router. Datagram routers only need new table entries.'],
    ['A store-and-forward switch starts to send a packet on the outgoing link as soon as the first bit has arrived.', false, 'It waits until the whole packet has been received.'],
    ['Packets of one flow always arrive in the order of sending in a datagram network.', false, 'They can take different paths or wait in different queues, so the order can change.'],
    ['The propagation delay of a link does not depend on the size of the packet.', true, 'It is the length of the link divided by the speed of the signal. The packet size changes the transmission delay.'],
    ['Queueing delay at a router is the same for all packets of a flow.', false, 'It depends on the number of packets that are waiting at that moment.'],
  ],
})
F({
  id: 'cn-switch-calc', s, tp: 'layering', m: 2, w: 1, lv: 3, tpl: 'cn.delay', tags: ['circuit-switching', 'packet-switching', 'tdm', 'store-and-forward'], basis: ['cse-2014-2-cs-26', 'cse-2012-cs-44', 'cse-2015-3-cs-36'],
  gen(r) {
    for (;;) {
      const form = r.pick(['tdm', 'cmp', 'cmp', 'vc', 'mux'])
      if (form === 'mux') {
        const n = r.int(4, 7)
        const c = r.int(2, n - 2)
        const p = r.pick([0.1, 0.2, 0.25, 0.5])
        const pr = (i) => C(n, i) * p ** i * (1 - p) ** (n - i)
        const v = sum(range(c + 1, n).map(pr))
        if (v < 0.01 || v > 0.9) continue
        const cap = c * 100
        return {
          t: `${n} users share a link of ${cap} kbps with packet switching. Each user is active with probability ${p}, independently of the others, and sends at 100 kbps when active. The probability that the active users together send more than the link can carry is ______.`,
          nat: { v, dp: 3 },
          ap: 'The link is overloaded when more users are active than it can carry. The number of active users has a binomial distribution.',
          con: ['Statistical multiplexing', 'Packet switching', 'Binomial distribution'],
          st: [['Limit', `The link carries $${cap} / 100 = ${c}$ active users. With circuit switching only ${c} users could be admitted at all.`], ['Overload', `It happens when ${c + 1}${c + 1 < n ? ` to ${n}` : ''} users are active:\n\n${range(c + 1, n).map((i) => `- $\\binom{${n}}{${i}} \\times ${p}^{${i}} \\times ${fx(1 - p)}^{${n - i}} = ${fx(pr(i), 5)}$`).join('\n')}`], ['Sum', `$${range(c + 1, n).map((i) => fx(pr(i), 5)).join(' + ')} = ${fx(v, 4)}$.`]],
          pit: [`Exactly ${c} active users fill the link but do not overload it.`],
          chk: () => { let q = 0; for (let m = 0; m < 2 ** n; m++) { const a = [...m.toString(2)].filter((x) => x === '1').length; if (a > c) q += p ** a * (1 - p) ** (n - a) } return q },
        }
      }
      const h = r.int(2, 5)
      const Rt = r.pick([1e6, 2e6, 4e6, 8e6, 10e6])
      if (form === 'tdm') {
        const sl = r.pick([8, 10, 16, 20, 24, 32])
        const Rl = r.pick([1.536e6, 2.048e6, 2e6, 4e6, 8e6])
        const F_ = r.pick([20, 40, 64, 80, 100, 160, 200, 640]) * 1000
        const su = r.int(1, 10) * 100
        const use = r.pick([1, 1, 2])
        const rt = (Rl / sl) * use
        const v = su + (F_ * 1000) / rt
        if (!near(rt) || !near(v * 100) || v > 60000) continue
        return {
          t: `Host A sends a file of ${F_} bits to host B over a circuit-switched network. All ${h} links on the path use time-division multiplexing with ${sl} time slots in each frame and have a bit rate of ${rate(Rl)}. The circuit gets ${use === 1 ? 'one slot' : `${use} slots`} in each frame on every link. It takes ${su} ms to set up the circuit. Propagation times and delays in the switches are negligible. The time in milliseconds from the start of the set-up until B has the whole file is ______.`,
          nat: num(v, 2),
          ap: 'A circuit gets only its share of the bit rate of a link. The bits flow through the switches without being stored, so the number of links does not multiply the transmission time.',
          con: ['Circuit switching', 'Time-division multiplexing', 'Transmission time'],
          st: [['Rate of the circuit', `$${use === 1 ? '' : `${use} \\times `}\\frac{${rate(Rl).replace(' ', '\\text{ ')}}}{${sl}} = ${rate(rt).replace(' ', '\\text{ ')}}$.`], ['Transmission', `$\\frac{${F_}\\text{ bits}}{${rate(rt).replace(' ', '\\text{ ')}}} = ${n4((F_ * 1000) / rt)}$ ms.`], ['Total', `$${su} + ${n4((F_ * 1000) / rt)} = ${n4(v)}$ ms. It is the same for any number of links.`]],
          pit: [`Do not multiply by ${h}: a circuit does not store the file at each switch.`],
          chk: () => su + ((F_ / use) * sl * 1000) / Rl,
        }
      }
      const P_ = r.pick([500, 1000, 1500, 2000])
      const n = r.int(5, 40)
      const H = r.pick([20, 25, 40, 50])
      const tp = ((P_ + H) * 8 * 1000) / Rt
      const M = P_ * n
      const su = r.int(1, 12) * 10
      if (form === 'cmp') {
        const cs = su + (M * 8 * 1000) / Rt
        const ps = (n + h - 1) * tp
        const v = Math.abs(cs - ps)
        if (!near(v * 1000) || v < 0.5) continue
        return {
          t: `A file of ${M} bytes is sent over a path of ${h} links, each with a bit rate of ${rate(Rt)}. Propagation and processing times are negligible.\n\n- With circuit switching, the set-up takes ${su} ms, and then the file is sent without headers at the full bit rate.\n- With datagram packet switching, the file is sent in packets with ${P_} data bytes and a header of ${H} bytes each. The routers use store-and-forward, and there is no other traffic.\n\nThe absolute difference in milliseconds between the times until the whole file has arrived is ______.`,
          nat: num(v, 2),
          ap: 'Circuit switching costs the set-up once, and then the bits flow without a stop. Packet switching costs headers and one extra packet time for each further link.',
          con: ['Circuit switching', 'Packet switching', 'Store-and-forward'],
          st: [['Circuit switching', `$${su} + \\frac{${M} \\times 8}{${rate(Rt).replace(' ', '\\text{ ')}}} = ${su} + ${n4((M * 8 * 1000) / Rt)} = ${n4(cs)}$ ms.`], ['Packet switching', `There are $${M} / ${P_} = ${n}$ packets of $${P_ + H}$ bytes, and each takes ${n4(tp)} ms on a link. The last one arrives after $(${n} + ${h} - 1) \\times ${n4(tp)} = ${n4(ps)}$ ms.`], ['Difference', `$|${n4(cs)} - ${n4(ps)}| = ${n4(v)}$ ms. ${cs < ps ? 'Circuit' : 'Packet'} switching is faster here.`]],
          pit: ['The packets overlap on the links. The time is not the number of packets times the number of links times the packet time.'],
          chk: () => { const free = Array(h).fill(0); let last = 0; for (let i = 0; i < n; i++) { let at = 0; for (let j = 0; j < h; j++) { at = Math.max(at, free[j]) + tp; free[j] = at } last = at } return Math.abs(last - su - (M * 8000) / Rt) },
        }
      }
      // Virtual circuit against datagrams: set-up against longer headers.
      const Hv = r.pick([4, 5, 8, 10])
      const Hd = r.pick([20, 25, 40])
      const td = ((P_ + Hd) * 8) / Rt
      const tv = ((P_ + Hv) * 8) / Rt
      const su2 = r.int(1, 20)
      // (n + h - 1) td > su + (n + h - 1) tv
      const q = su2 / 1000 / (td - tv)
      const nmin = Math.floor(q + 1e-9) + 1 - (h - 1)
      if (nmin < 5 || nmin > 5000) continue
      return {
        t: `A host sends $n$ packets with ${P_} data bytes each over a path of ${h} links with a bit rate of ${rate(Rt)} each. The routers use store-and-forward. Propagation and processing times are negligible, and there is no other traffic. In a datagram network each packet has a header of ${Hd} bytes. In a virtual-circuit network the header has only ${Hv} bytes, but the circuit must first be set up, which takes ${su2} ms. The smallest $n$ for which the last packet arrives earlier with the virtual circuit (set-up included) than with datagrams is ______.`,
        nat: nmin,
        ap: 'Write both times with n + h − 1 packet transmissions. The virtual circuit wins when the time saved on headers is larger than the set-up time.',
        con: ['Virtual circuit', 'Datagram', 'Header overhead'],
        st: [['Both times', `Datagrams: $(n + ${h - 1}) \\times \\frac{${P_ + Hd} \\times 8}{R}$. Virtual circuit: $${su2}\\text{ ms} + (n + ${h - 1}) \\times \\frac{${P_ + Hv} \\times 8}{R}$.`], ['Saving for each packet time', `The header is ${Hd - Hv} bytes shorter. That saves $\\frac{${(Hd - Hv) * 8}\\text{ bits}}{${rate(Rt).replace(' ', '\\text{ ')}}} = ${n4((td - tv) * 1e6)}$ µs.`.replace('µs', 'microseconds')], ['Condition', `$(n + ${h - 1}) \\times ${n4((td - tv) * 1e6)} > ${su2 * 1000}$, so $n + ${h - 1} > ${fx(q, 3)}$. The smallest $n$ is ${nmin}.`]],
        pit: ['The saving counts $n + h - 1$ times, not $n \\times h$ times, because the packets overlap on the links.'],
        chk: () => { let x = 1; while (!((x + h - 1) * (Hd - Hv) * 8 * 1000 > su2 * Rt * (1 + 1e-12))) x++; return x },
      }
    }
  },
})
pool({
  id: 'cn-pool-layers', s, tp: 'layering', m: 1, w: 1.8, tpl: 'cn.layers', tags: ['layers', 'protocol-layers', 'PDU'], basis: ['cse-2025-1-cs-6', 'cse-2018-cs-13', 'cse-2014-3-cs-23', 'cse-2013-cs-14'],
  stem: 'Consider the Internet protocol stack with the application, transport, network, link and physical layers. Which of the following statements about layering is/are TRUE?',
  idea: 'Each layer uses the service of the layer below and offers a service to the layer above. Routers work up to the network layer; the transport and application layers run in the end hosts.',
  items: [
    ['A layer can be changed inside without a change in the other layers, as long as the service it offers stays the same.', true, 'The other layers depend only on the service, not on how it is made.'],
    ['When data moves down the stack at the sender, each of the transport, network and link layers adds its own control information.', true, 'This is called encapsulation: the unit of the upper layer becomes the payload of the lower layer.'],
    ['The network layer at the destination host passes the link-layer header up to the transport layer.', false, 'Each layer removes its own header. The link-layer header is already gone at the network layer.'],
    ['A router on the path normally reads the network-layer header of a datagram.', true, 'It needs the destination IP address to choose the outgoing link.'],
    ['A router on the path must reassemble the TCP byte stream before it forwards a datagram.', false, 'TCP runs in the two end hosts. The router forwards each datagram on its own.'],
    ['The transport layer offers communication between processes, while the network layer offers communication between hosts.', true, 'Port numbers name the processes, and IP addresses name the interfaces of hosts.'],
    ['The link-layer header of a frame stays the same on all links from the source host to the destination host.', false, 'The link layer works on one link. A router removes the old header and makes a new one for the next link.'],
    ['Two adjacent links on a path may use different link-layer protocols.', true, 'The router takes the datagram out of one frame and puts it into a frame of the other kind.'],
    ['Layering can lead to the same function, for example error detection, in more than one layer.', true, 'The link layer checks frames and TCP checks segments. This repetition is a known cost of layering.'],
    ['The headers of the lower layers make the amount of data on the link larger than the application data.', true, 'Each header is an overhead that must be sent as well.'],
    ['HTTP is an application-layer protocol that uses the service of TCP.', true, 'HTTP messages are carried in the byte stream of a TCP connection.'],
    ['TCP is a network-layer protocol.', false, 'TCP is a transport-layer protocol. The network-layer protocol below it is IP.'],
    ['Congestion control of TCP is carried out by the link layer of the routers.', false, 'The TCP sender in the end host adapts its congestion window.'],
    ['Peer layers in two hosts exchange messages directly with each other without using the lower layers.', false, 'The communication between peers is logical. The data really goes down one stack and up the other.'],
    ['The payload of an IP datagram can be a TCP segment.', true, 'The transport-layer segment is the data that the network layer carries.'],
    ['Routing protocols fill the forwarding tables that the network layer of a router uses.', true, 'They compute the paths, and the forwarding function then looks up each datagram.'],
  ],
})
F({
  id: 'cn-layer-overhead', s, tp: 'layering', m: 1, w: 0.7, tpl: 'cn.layers', tags: ['layers', 'protocol-layers', 'efficiency'], basis: ['cse-2025-1-cs-6', 'cse-2014-3-cs-23', 'cse-2013-cs-14'],
  gen(r) {
    if (r.bool(0.4)) {
      const n = r.int(1, 6)
      const ask = r.pick(['net', 'link', 'link'])
      const v = { net: n + 2, link: 2 * n + 2, tr: 2 }[ask]
      return {
        t: `A TCP segment travels from host A to host B through ${n} router${n > 1 ? 's' : ''}. There are no other devices on the path. The transport, network and link layers handle it at A and at B, and each router handles it at the network layer and at the link layer of both links that it uses. Count each layer once for each time it handles the data; at a router, the link layer is counted once for the incoming link and once for the outgoing link. The total number of times that the data is handled by the ${{ net: 'network', link: 'link', tr: 'transport' }[ask]} layer on the way from A to B, including A and B, is ______.`,
        nat: v, ap: 'Draw the path. The end hosts use all layers. A router goes up to the network layer and down again.', con: ['Layering', 'Routers and end hosts'],
        st: [['End hosts', 'A and B use the transport, the network and the link layer once each.'], ['Routers', `Each of the ${n} routers uses the network layer once and the link layer twice. It does not use the transport layer.`], ['Count', { net: `$2 + ${n} = ${v}$.`, link: `$2 + 2 \\times ${n} = ${v}$.`, tr: 'Only A and B count: **2**.' }[ask]]],
        chk: () => { let c = 0; for (const x of ['h', ...Array(n).fill('r'), 'h']) c += x === 'h' ? 1 : { net: 1, link: 2, tr: 0 }[ask]; return c },
      }
    }
    const M = r.int(10, 60) * 100
    const mss = r.pick([400, 500, 800, 1000, 1200, 1460])
    const [a, b, c] = [20, 20, r.pick([18, 18, 14, 26])]
    const n = Math.ceil(M / mss)
    const tot = M + n * (a + b + c)
    const f = r.bool(0.5)
    return {
      t: `An application gives a message of ${M} bytes to the transport layer. The transport layer puts at most ${mss} bytes of the message into one segment and adds a header of ${a} bytes to each segment. The network layer adds ${b} bytes to each segment, and the link layer adds ${c} bytes to each datagram. Nothing is fragmented or lost, and each segment except the last one is as full as possible. ${f ? 'The total number of bytes that the link layer sends for this message is' : 'The percentage of the bytes sent by the link layer that belong to the message is'} ______.`,
      nat: f ? tot : num((100 * M) / tot, 1),
      ap: 'Find the number of segments first. Then every segment carries one header of each of the three layers.',
      con: ['Encapsulation', 'Header overhead', 'Layering'],
      st: [['Segments', `$\\lceil ${M} / ${mss} \\rceil = ${n}$ segments.`], ['Headers', `Each carries $${a} + ${b} + ${c} = ${a + b + c}$ extra bytes: $${n} \\times ${a + b + c} = ${n * (a + b + c)}$ bytes.`], ['Result', `$${M} + ${n * (a + b + c)} = ${tot}$ bytes${f ? '.' : `, and $${M} / ${tot} = ${fx((100 * M) / tot, 1)}\\%$.`}`]],
      pit: ['The last segment is shorter, but it has full headers as well.'],
      chk: () => { let t = 0; for (let x = M; x > 0; x -= mss) t += Math.min(x, mss) + a + b + c; return f ? t : (100 * M) / t },
    }
  },
})

/* ── Routing ── */
pool({
  id: 'cn-pool-route', s, tp: 'routing', m: 1, w: 2, tpl: 'cn.routefacts', tags: ['distance-vector', 'link-state', 'count-to-infinity', 'ospf', 'rip'], basis: ['cse-2014-1-cs-23', 'cse-2014-2-cs-23', 'cse-2017-2-cs-9', 'cse-2023-cs-15', 'cse-2025-2-cs-7'],
  stem: 'Which of the following statements about routing protocols is/are TRUE?',
  idea: 'Distance vector: tell your neighbours all your distances (Bellman-Ford). Link state: tell all routers the costs of your own links, and then run Dijkstra on the whole map.',
  items: [
    ['In link state routing, each router sends information about its own links to all routers in the area.', true, 'The link state packets are flooded, so every router gets the same map.'],
    ['In distance vector routing, each router sends its distance vector only to its direct neighbours.', true, 'The information spreads from neighbour to neighbour in later exchanges.'],
    ['In distance vector routing, each router knows the complete topology of the network.', false, 'It knows only its links and the distances that the neighbours have reported.'],
    ['The count-to-infinity problem is a problem of distance vector routing.', true, 'Two routers can keep raising a distance because each one trusts the outdated value of the other.'],
    ['Link state routing commonly uses Dijkstra\'s algorithm to compute shortest paths.', true, 'Each router runs it on the map with itself as the source.'],
    ['RIP uses link state routing.', false, 'RIP is a distance vector protocol with the hop count as metric.'],
    ['OSPF is a link state protocol.', true, 'OSPF routers flood link state advertisements and run Dijkstra\'s algorithm.'],
    ['In RIP a distance of 16 hops means that the destination is unreachable.', true, 'The small value of infinity limits the counting to infinity.'],
    ['In split horizon, a router does not report a route to the neighbour from which it has learned this route.', true, 'This stops the neighbour from using a route that leads back through itself.'],
    ['Split horizon with poisoned reverse prevents every routing loop in distance vector routing, also loops of three or more routers.', false, 'It only prevents loops between two neighbours.'],
    ['In distance vector routing, good news (a lower link cost) spreads slowly and bad news (a failed link) spreads quickly.', false, 'It is the other way round: lower costs spread quickly, and failures can lead to counting to infinity.'],
    ['Distance vector routing is based on the Bellman-Ford equation.', true, 'The distance to a destination is the smallest sum of a link cost and the distance reported by this neighbour.'],
    ['Flooding in link state routing uses sequence numbers so that a router can recognise old or repeated packets.', true, 'A packet that is not newer than the stored one is not forwarded again.'],
    ['In link state routing, a router computes its paths from distance values that its neighbours have computed.', false, 'It uses the link costs themselves and computes all distances on its own.'],
    ['After the link state information has been flooded and has not changed, all routers of the area have the same map of the network.', true, 'Each router then runs the shortest path algorithm on the same graph.'],
    ['RIP chooses paths by the bit rate of the links.', false, 'RIP counts hops only.'],
  ],
})
F({
  id: 'cn-dv-update', s, tp: 'routing', m: 2, w: 0.9, tpl: 'cn.dv', tags: ['distance-vector', 'routing-table', 'bellman-ford', 'routing'], basis: ['cse-2010-cs-54', 'cse-2011-cs-52', 'cse-2021-2-cs-45', 'cse-2022-cs-47'],
  gen(r) {
    for (;;) {
      const nb = ['A', 'B', 'C']
      const ds = ['P', 'Q', 'S', 'T', 'U'].slice(0, r.int(4, 5))
      const c = nb.map(() => r.int(1, 9))
      const V = nb.map(() => ds.map(() => r.int(1, 16)))
      const via = ds.map((_, i) => nb.map((_, j) => c[j] + V[j][i]))
      const best = via.map((x) => Math.min(...x))
      const nx = via.map((x, i) => x.indexOf(best[i]))
      if (via.some((x, i) => x.filter((y) => y === best[i]).length > 1) || uniq(nx).length < 2) continue
      const form = r.pick(['sum', 'msq', 'mcq'])
      const pre = `A router X uses distance vector routing. It has three neighbours A, B and C. The figure shows the costs of its links. X has just received the following distance vectors from its neighbours. X has no other link and now computes its routing table again, using only these vectors.\n\n${tbl(['Destination', 'From A', 'From B', 'From C'], ds.map((d, i) => [d, ...V.map((v) => v[i])]))}`
      const fig = graphFig([{ id: 'X', x: 80, y: 130 }, { id: 'A', x: 320, y: 40 }, { id: 'B', x: 350, y: 130 }, { id: 'C', x: 320, y: 220 }], nb.map((x, i) => ['X', x, c[i]]), { title: `Router X with links to A (cost ${c[0]}), B (cost ${c[1]}) and C (cost ${c[2]})`, w: 420, h: 260 })
      const com = { fig, ap: 'For each destination add the cost of the link to the distance that this neighbour reports. The smallest sum is the new distance, and the neighbour that gives it is the next hop.', con: ['Distance vector routing', 'Bellman-Ford equation', 'Next hop'],
        st: [['The rule', `$D_X(d) = \\min(${c[0]} + D_A(d),\\ ${c[1]} + D_B(d),\\ ${c[2]} + D_C(d))$.`], ['Compute each row', tbl(['Destination', 'Via A', 'Via B', 'Via C', 'Cost', 'Next hop'], ds.map((d, i) => [d, ...nb.map((_, j) => `${c[j]} + ${V[j][i]} = ${via[i][j]}`), best[i], nb[nx[i]]]))]],
        pit: ['The neighbour with the cheapest link or the smallest reported distance is not always the best. Only the sum counts.'] }
      const ck = () => ds.every((_, i) => { let b = [Infinity]; nb.forEach((_, j) => { if (c[j] + V[j][i] < b[0]) b = [c[j] + V[j][i], j] }); return b[0] === best[i] && b[1] === nx[i] })
      if (form === 'sum') return { ...com, t: `${pre}\n\nThe sum of the new distances from X to ${and(ds)} is ______.`, nat: sum(best), st: [...com.st, ['Sum', `$${best.join(' + ')} = ${sum(best)}$.`]], chk: () => (ck() ? ds.reduce((a, _, i) => a + Math.min(...nb.map((_, j) => c[j] + V[j][i])), 0) : -1) }
      if (form === 'msq') {
        const o = r.sample(range(0, ds.length - 1), 4).map((i) => { const kind = r.pick([0, 0, 1, 2]); const j = kind === 1 ? r.pick([0, 1, 2].filter((x) => x !== nx[i])) : nx[i]; const v = kind === 1 ? via[i][j] : kind === 2 ? V[nx[i]][i] : best[i]; return [`The new entry for ${ds[i]} is: distance ${v}, next hop ${nb[j]}.`, kind === 0, kind === 0 ? `The sums are ${via[i].join(', ')}, and the smallest one is by way of ${nb[j]}.` : kind === 1 ? `By way of ${nb[nx[i]]} the distance is only ${best[i]}.` : `The link cost ${c[nx[i]]} was not added. The distance is ${best[i]}.`] })
        if (!o.some((x) => x[1])) continue
        return { ...com, t: `${pre}\n\nWhich of the following statements is/are TRUE?`, msq: o, chk: ck }
      }
      const row = (f) => ds.map((d, i) => `${d}: ${f(i)[0]}, ${f(i)[1]}`).join('; ')
      const near_ = c.indexOf(Math.min(...c))
      return { ...com, t: `${pre}\n\nWhich one of the following gives the new distance and the next hop for each destination?`,
        mcq: { c: [row((i) => [best[i], nb[nx[i]]]), 'Each entry is the smallest of the three sums.'], w: [
          [row((i) => { const v = V.map((x) => x[i]); const j = v.indexOf(Math.min(...v)); return [c[j] + v[j], nb[j]] }), 'This takes the neighbour with the smallest reported distance and forgets that the link costs differ.'],
          [row((i) => [V[nx[i]][i], nb[nx[i]]]), 'The next hops are right, but the cost of the link to the neighbour was not added.'],
          [row((i) => [via[i][near_], nb[near_]]), `This sends everything to ${nb[near_]}, the neighbour with the cheapest link.`],
          [row((i) => { const v = V.map((x) => x[i]); return [Math.min(...v), nb[v.indexOf(Math.min(...v))]] }), 'This takes the smallest reported distance without any link cost.'],
        ] }, chk: ck }
    }
  },
})
F({
  id: 'cn-dv-infinity', s, tp: 'routing', m: 2, w: 0.8, lv: 3, tpl: 'cn.dv', tags: ['count-to-infinity', 'distance-vector', 'routing-table', 'rip'], basis: ['cse-2011-cs-53', 'cse-2022-cs-47', 'cse-2021-2-cs-45', 'cse-2010-cs-55'],
  gen(r) {
    for (;;) {
      const nm = r.pick([['A', 'B', 'C', 'D'], ['P', 'Q', 'R', 'S'], ['A', 'B', 'C', 'D', 'E'], ['K', 'L', 'M']])
      const w = nm.slice(1).map(() => r.pick([1, 1, 2, 3]))
      const INF = r.pick([16, 16, 20, 32])
      const m = nm.length
      const d0 = nm.map((_, i) => sum(w.slice(0, i)))
      const run = [d0]
      for (let q = 1; q < 80; q++) {
        const p = run.at(-1)
        run.push(p.map((_, i) => (i === 0 ? 0 : Math.min(INF, ...[i - 1, i + 1].filter((j) => j > 0 && j < m).map((j) => p[j] + w[Math.min(i, j)])))))
        if (run.at(-1).slice(1).every((x) => x >= INF)) break
      }
      const end = run.length - 1
      const form = r.pick(['k', 'k', 'inf'])
      const kk = r.int(2, 6)
      if (kk >= end) continue
      const x = r.int(1, m - 1)
      const ans = form === 'inf' ? end : run[kk][x]
      if (form === 'k' && ans >= INF) continue
      const ord = `${kk}${['th', 'st', 'nd', 'rd'][kk] ?? 'th'}`
      const last = form === 'inf' ? end : kk
      const rows = run.slice(0, last + 1).map((q, i) => [i === 0 ? 'before the failure' : i, ...q.slice(1).map((v) => (v >= INF ? `${INF} (∞)` : v))])
      return {
        t: `The figure shows the routers of a network in a row and the costs of the links. From left to right the costs are ${w.join(', ')}. The routers use distance vector routing without split horizon or poisoned reverse, and all tables are correct at the start. Then the link between ${nm[0]} and ${nm[1]} fails for good, and ${nm[1]} notices this at once. From then on the routers work in rounds. In each round all routers send their present distances to their neighbours at the same time, and each router then sets its distance to ${nm[0]} to the smallest sum of a link cost and the distance just received over this link. In the first round the distances from before the failure are sent. Every value of ${INF} or more is stored as ${INF}, which means "unreachable". ${form === 'inf' ? `The number of rounds after which all routers except ${nm[0]} have marked ${nm[0]} as unreachable for the first time is` : `The distance to ${nm[0]} in the table of ${nm[x]} after the ${ord} round is`} ______.`,
        nat: ans,
        fig: graphFig(nm.map((n, i) => ({ id: n, x: 45 + i * 110, y: 60 })), nm.slice(1).map((n, i) => [nm[i], n, w[i]]), { title: `Routers in a row: ${nm.map((n, i) => (i ? `${w[i - 1]} to ${n}` : n)).join(', ')}`, w: 90 + 110 * (m - 1), h: 110 }),
        ap: `After the failure nobody has a real path to ${nm[0]}, but each router still trusts old distances of its neighbours. Compute the rounds one by one from the values of the round before.`,
        con: ['Count to infinity', 'Distance vector routing', 'Synchronous rounds'],
        st: [['Update rule', `${nm[1]} can now use only the vector of ${nm[2]}. ${m > 3 ? `The last router ${nm.at(-1)} has only one neighbour, and the others take the better one of two neighbours.` : `${nm[2]} has only the neighbour ${nm[1]}.`}`], ['Rounds', tbl(['Round', ...nm.slice(1)], rows)], ['Result', form === 'inf' ? `All values are ${INF} for the first time after round ${end}.` : `After round ${kk}, ${nm[x]} has the distance ${ans}.`]],
        pit: ['In one round all routers use the values of the round before, not the values that others have just computed in the same round.'],
        chk: () => {
          // The same process written with matrices of costs.
          const W = nm.map((_, i) => nm.map((_, j) => (Math.abs(i - j) === 1 && i * j > 0 ? w[Math.min(i, j)] : 1e9)))
          let v = d0.slice(1)
          for (let q = 1; q < 200; q++) { v = v.map((_, i) => Math.min(INF, Math.min(...v.map((y, j) => y + W[i + 1][j + 1])))); if (form === 'k' ? q === kk : v.every((y) => y === INF)) return form === 'k' ? v[x - 1] : q }
          return -1
        },
      }
    }
  },
})
F({
  id: 'cn-ls-dijkstra', s, tp: 'routing', m: 2, w: 0.9, lv: 3, tpl: 'cn.routefacts', tags: ['link-state', 'routing', 'routing-table', 'ospf'], basis: ['cse-2014-1-cs-23', 'cse-2017-2-cs-9', 'cse-2023-cs-15'],
  gen(r) {
    for (;;) {
      const V = [...r.pick(['ABCDEF', 'PQRSTU', 'KLMNOP', 'UVWXYZ', 'GHIJKL', 'EFGHIJ'])]
      const cand = [[0, 2], [2, 4], [1, 3], [3, 5], [0, 1], [2, 3], [4, 5], r.pick([[0, 3], [1, 2]]), r.pick([[2, 5], [3, 4]])]
      const E = r.shuffle(cand).slice(0, r.int(8, 9)).map(([a, b]) => [a, b, r.int(1, 12)])
      const adj = (u) => E.flatMap(([a, b, w]) => (a === u ? [[b, w]] : b === u ? [[a, w]] : []))
      const src = r.pick([0, 1, 4, 5])
      const D = V.map(() => Infinity)
      const pr = V.map(() => -1)
      D[src] = 0
      const S = []
      const rows = []
      let tie = false
      let better = 0
      while (S.length < 6) {
        const left = range(0, 5).filter((i) => !S.includes(i))
        const u = left.reduce((a, b) => (D[b] < D[a] ? b : a))
        if (D[u] === Infinity) break
        if (left.filter((i) => D[i] === D[u]).length > 1) tie = true
        S.push(u)
        for (const [v, w] of adj(u)) if (!S.includes(v)) { if (D[u] + w === D[v]) tie = true; if (D[u] + w < D[v]) { if (D[v] < Infinity) better++; D[v] = D[u] + w; pr[v] = u } }
        rows.push([V[u], ...range(0, 5).filter((i) => i !== src).map((i) => (S.includes(i) ? (i === u ? `**${D[i]}**` : '') : D[i] === Infinity ? '∞' : `${D[i]}, ${V[pr[i]]}`))])
      }
      if (S.length < 6 || tie || better < 2) continue
      const path = (v) => (v === src ? [src] : [...path(pr[v]), v])
      const hop = V.map((_, v) => (v === src ? -1 : path(v)[1]))
      const oth = range(0, 5).filter((i) => i !== src)
      const form = r.pick(['order', 'hops', 'sum', 'table'])
      const pre = `The figure shows the routers of a network and the costs of the links, which are the same in both directions. The routers use link state routing. After flooding, router ${V[src]} runs Dijkstra's algorithm with itself as the source.`
      const st = [['Run the algorithm', `Each row adds the router with the smallest distance. An entry shows the distance and the previous router.\n\n${tbl(['Added', ...oth.map((i) => V[i])], rows)}`], ['Shortest paths', oth.map((v) => `- ${V[v]}: ${path(v).map((x) => V[x]).join(' → ')}, cost ${D[v]}`).join('\n')]]
      const com = { fig: graphFig(gridPts(V), E.map(([a, b, w]) => [V[a], V[b], w]), { title: `Network of six routers with ${E.length} links and their costs`, w: 460, h: 300 }), ap: 'In each step add the router with the smallest known distance, and then check whether the paths through it are shorter for its neighbours.', con: ['Link state routing', "Dijkstra's algorithm", 'Next hop'], pit: ['A distance is final only when the router has been added. Until then a cheaper path may still be found.'] }
      const fw = () => { const M = V.map((_, i) => V.map((_, j) => (i === j ? 0 : Math.min(Infinity, ...E.filter(([a, b]) => (a === i && b === j) || (a === j && b === i)).map((e) => e[2]))))); for (const m of range(0, 5)) for (const i of range(0, 5)) for (const j of range(0, 5)) M[i][j] = Math.min(M[i][j], M[i][m] + M[m][j]); return M }
      if (form === 'order') {
        const nm = (q) => q.map((i) => V[i]).join(', ')
        const key = S.slice(1)
        const w = []
        const hops = range(0, 5).map((v) => { let q = [src]; let d = 0; while (!q.includes(v)) { q = uniq([...q, ...q.flatMap((u) => adj(u).map((x) => x[0]))]); d++ } return d })
        const bfs = [...oth].sort((a, b) => hops[a] - hops[b] || a - b)
        const greedy = []; { let u = src; const seen = [src]; while (seen.length < 6) { const n = adj(u).filter((x) => !seen.includes(x[0])).sort((a, b) => a[1] - b[1])[0]; if (!n) break; u = n[0]; seen.push(u); greedy.push(u) } }
        w.push([nm(bfs), 'This is the order by the number of hops. Dijkstra\'s algorithm uses the cost.'])
        if (greedy.length === 5) w.push([nm(greedy), 'This always follows the cheapest link from the last router. The algorithm compares total distances from the source.'])
        for (const i of r.shuffle([0, 1, 2, 3])) { const q = [...key]; [q[i], q[i + 1]] = [q[i + 1], q[i]]; w.push([nm(q), `${V[key[i]]} has the smaller distance (${D[key[i]]} against ${D[key[i + 1]]}), so it is added before ${V[key[i + 1]]}.`]) }
        const ws = w.filter((x) => x[0] !== nm(key))
        return { ...com, t: `${pre} In which order are the other routers added to the set of routers whose shortest distance is final?`, mcq: { c: [nm(key), 'The routers are added in the order of their distances.'], w: ws }, st: [...st, ['Order', `By distance: ${key.map((v) => `${V[v]} (${D[v]})`).join(', ')}.`]], chk: () => { const M = fw()[src]; return key.every((v, i) => i === 0 || M[key[i - 1]] < M[v]) } }
      }
      if (form === 'sum') return { ...com, t: `${pre} The sum of the costs of the shortest paths from ${V[src]} to all other routers is ______.`, nat: sum(oth.map((v) => D[v])), st: [...st, ['Sum', `$${oth.map((v) => D[v]).join(' + ')} = ${sum(oth.map((v) => D[v]))}$.`]], chk: () => sum(fw()[src]) }
      const nbs = uniq(oth.map((v) => hop[v]))
      if (nbs.length < 2) continue
      if (form === 'hops') {
        const h = r.pick(nbs)
        const c = oth.filter((v) => hop[v] === h)
        if (c.length === 1 && r.bool(0.7)) continue
        return { ...com, t: `${pre} In the forwarding table of ${V[src]}, the number of destination routers whose next hop is ${V[h]} (including ${V[h]} itself, if it applies) is ______.`, nat: c.length, st: [...st, ['Next hops', `The next hop is the second router on the path. It is ${V[h]} for ${and(c.map((v) => V[v]))}: **${c.length}**.`]], chk: () => { const M = fw(); return oth.filter((v) => adj(src).some(([n, w]) => n === h && w + M[n][v] === M[src][v])).length } }
      }
      const all = adj(src).map((x) => x[0])
      const o = r.sample(oth, 4).map((v) => { const t = r.bool(0.5); const n = t ? hop[v] : r.pick(all.filter((x) => x !== hop[v])); return [`For destination ${V[v]}, the next hop is ${V[n]}.`, t, `The shortest path is ${path(v).map((x) => V[x]).join(' → ')} with cost ${D[v]}.`] })
      if (!o.some((x) => x[1])) continue
      return { ...com, t: `${pre} Which of the following entries is/are in the forwarding table of ${V[src]}?`, msq: o, st, chk: () => { const M = fw(); return oth.every((v) => adj(src).filter(([n, w]) => w + M[n][v] === M[src][v]).map((x) => x[0]).join() === String(hop[v])) } }
    }
  },
})

/* ── Error detection and correction ── */
const GENS = ['1011', '1101', '1001', '10011', '11001', '10101', '110101', '101', '11011']
const poly = (g) => [...g].map((b, i) => [b, g.length - 1 - i]).filter((x) => x[0] === '1').map(([, e]) => (e === 0 ? '1' : e === 1 ? 'x' : `x^{${e}}`)).join(' + ')
/** Long division, bit by bit: remainder and the steps. */
function crcDiv(bits, g) {
  const a = [...bits].map(Number)
  const st = []
  for (let i = 0; i + g.length <= a.length; i++) if (a[i]) { const before = a.slice(i, i + g.length).join(''); [...g].forEach((b, j) => { a[i + j] ^= Number(b) }); st.push([before, a.slice(i, i + g.length).join('')]) }
  return { rem: a.slice(1 - g.length).join(''), st }
}
const modInt = (v, g) => { const n = g.toString(2).length; for (let L = v.toString(2).length; v && (L = v.toString(2).length) >= n;) v ^= g << (L - n); return v }
F({
  id: 'cn-crc-calc', s, tp: 'datalink', m: 2, w: 1.1, tpl: 'cn.crc', tags: ['crc', 'polynomial-division', 'error-detection'], basis: ['cse-2017-1-cs-32', 'cse-2021-2-cs-34', 'cse-2026-2-cs-33', 'cse-2009-cs-48'],
  gen(r) {
    for (;;) {
      const g = r.pick(GENS)
      const n = g.length - 1
      const m = r.int(6, 9)
      const M = `1${range(2, m).map(() => r.int(0, 1)).join('')}`
      const { rem, st } = crcDiv(M + '0'.repeat(n), g)
      if (st.length < 3) continue
      const gt = r.bool() ? `the generator polynomial $G(x) = ${poly(g)}$` : `the generator ${k(g)}`
      const work = (q) => `${tbl(['Part of the dividend', 'XOR with the generator'], q.map(([a, b]) => [k(a), k(b)]))}`
      const com = { ap: 'Append as many zeros as the degree of the generator and divide with XOR, without carries. The remainder is sent in place of the zeros, so a correct frame is divisible by the generator.', con: ['CRC', 'Division modulo 2', 'Error detection'], pit: [`The remainder has exactly ${n} bits. Leading zeros must be kept.`] }
      if (r.bool(0.6)) {
        const flip = (x, i) => x.slice(0, i) + (x[i] === '1' ? '0' : '1') + x.slice(i + 1)
        const bad = r.shuffle([[M + crcDiv(M, g).rem, 'This divides the message without appended zeros.'], ...(rem !== [...rem].reverse().join('') ? [[M + [...rem].reverse().join(''), 'The bits of the remainder are in the reverse order.']] : []), ...range(0, n - 1).map((i) => [M + flip(rem, i), 'One bit of the remainder is wrong, so this word is not divisible by the generator.'])])
        return { ...com, t: `The message ${k(M)} is protected with a CRC with ${gt}. Which one of the following bit strings is transmitted?`, mcq: { c: [M + rem, 'It is the message followed by the remainder, and it is divisible by the generator.'], w: bad.filter((x) => x[0] !== M + rem) },
          st: [['Prepare', `The generator is ${k(g)}. Its degree is ${n}, so ${n} zeros are appended: ${k(M + '0'.repeat(n))}.`], ['Divide', `Each time the leading bit is 1, XOR with ${k(g)} and move on to the next leading 1.\n\n${work(st)}\n\nThe remainder is ${k(rem)}.`], ['Transmitted word', `${k(M)} followed by ${k(rem)}: ${k(M + rem)}.`]],
          chk: () => modInt(parseInt(M, 2) << n, parseInt(g, 2)) === parseInt(rem, 2) && modInt(parseInt(M + rem, 2), parseInt(g, 2)) === 0 }
      }
      const words = range(1, 4).map(() => { const A = `1${range(2, m).map(() => r.int(0, 1)).join('')}`; const c = A + crcDiv(A + '0'.repeat(n), g).rem; if (r.bool()) return c; const x = [...c]; for (const i of r.sample(range(1, c.length - 1), r.int(1, 3))) x[i] = x[i] === '1' ? '0' : '1'; return x.join('') })
      const R_ = words.map((x) => crcDiv(x, g).rem)
      const ok = R_.map((x) => !x.includes('1'))
      if (!ok.some(Boolean) || uniq(words).length < 4) continue
      return { ...com, t: `A receiver checks frames with a CRC with ${gt}. The check bits are at the right end of each frame. Which of the following received bit strings is/are accepted as free of errors?`, msq: words.map((x, i) => [k(x), ok[i], `The remainder of the division by ${k(g)} is ${k(R_[i])}.`]),
        st: [['The test', `The generator is ${k(g)}. The receiver divides the whole frame, including the check bits, and accepts it if the remainder is ${k('0'.repeat(n))}.`], ['Divide', words.map((x, i) => `- ${k(x)}: remainder ${k(R_[i])}, ${ok[i] ? 'accepted' : 'rejected'}`).join('\n')], ['One division in detail', `For ${k(words[0])}:\n\n${work(crcDiv(words[0], g).st)}`]],
        chk: () => words.every((x, i) => (modInt(parseInt(x, 2), parseInt(g, 2)) === 0) === ok[i]) }
    }
  },
})
pool({
  id: 'cn-pool-crc', s, tp: 'datalink', m: 1, w: 0.8, tpl: 'cn.crc', tags: ['crc', 'error-detection', 'parity', 'hamming-distance'], basis: ['cse-2009-cs-48', 'cse-2026-2-cs-33', 'cse-2021-2-cs-34'],
  stem: 'Which of the following statements about error detection and correction is/are TRUE? ($G(x)$ is the generator polynomial of a CRC, and $E(x)$ is the error polynomial with a term $x^i$ for each inverted bit $i$.)',
  idea: 'A CRC misses an error exactly when E(x) is divisible by G(x). A code with minimum distance d detects d − 1 errors and corrects ⌊(d − 1)/2⌋ errors.',
  items: [
    ['A CRC fails to detect an error exactly when $E(x)$ is non-zero and divisible by $G(x)$.', true, 'The receiver divides $T(x) + E(x)$, and $T(x)$ is divisible by $G(x)$.'],
    ['If $G(x)$ has at least two terms, one of which is $1$, all single-bit errors are detected.', true, 'Then $E(x) = x^i$ has no factor with more than one term, so it is not divisible by $G(x)$.'],
    ['If $x + 1$ is a factor of $G(x)$, all errors with an odd number of inverted bits are detected.', true, 'Every multiple of $x + 1$ has an even number of terms.'],
    ['If $G(x)$ has degree $r$ and a constant term 1, all burst errors of length at most $r$ are detected.', true, 'Such a burst is $x^i B(x)$ with $B(x)$ of degree below $r$, which $G(x)$ cannot divide.'],
    ['A generator polynomial of degree $r$ gives $r + 1$ check bits.', false, 'The remainder has a degree below $r$, so there are $r$ check bits.'],
    ['With $G(x) = x^4$, all single-bit errors are detected.', false, 'The error $E(x) = x^5$ is divisible by $x^4$, so an error in this bit is missed.'],
    ['A CRC with a generator of degree 16 detects every possible error.', false, 'Every error polynomial that is a multiple of $G(x)$ is missed.'],
    ['One parity bit for a block detects every error with two inverted bits.', false, 'Two inverted bits leave the parity unchanged.'],
    ['One parity bit for a block detects every error with an odd number of inverted bits.', true, 'An odd number of changes inverts the parity.'],
    ['A code with a minimum Hamming distance of 4 can detect all errors of up to 3 bits.', true, 'Three changes cannot turn one codeword into another one.'],
    ['A code with a minimum Hamming distance of 4 can correct all errors of 2 bits.', false, 'Correcting 2 errors needs a distance of at least $2 \\times 2 + 1 = 5$.'],
    ['To correct all single-bit errors, a code needs a minimum Hamming distance of at least 3.', true, 'Then a word with one error is closer to the right codeword than to any other.'],
    ['Two-dimensional parity (one parity bit for each row and each column) can correct any single-bit error.', true, 'The wrong row parity and the wrong column parity cross at the inverted bit.'],
    ['In the CRC computation, subtraction and addition are the same operation.', true, 'Both are the bitwise XOR, because the arithmetic is modulo 2.'],
    ['In even parity, the parity bit is always 0.', false, 'The parity bit is chosen so that the total number of 1 bits is even, so it can be 0 or 1.'],
  ],
})
const hd = (a, b) => [...a].filter((x, i) => x !== b[i]).length
const syn = (w) => [...w].reduce((a, b, i) => (b === '1' ? a ^ (i + 1) : a), 0)
F({
  id: 'cn-hamming', s, tp: 'datalink', m: 2, w: 1.2, tpl: 'cn.hamming', tags: ['hamming-code', 'hamming-distance', 'error-correction', 'minimum-distance'], basis: ['cse-2017-2-cs-34', 'cse-2021-1-cs-29'],
  gen(r) {
    for (;;) {
      const form = r.pick(['dist', 'dist', 'fix', 'fix', 'enc', 'len'])
      if (form === 'dist') {
        const L = r.int(7, 10)
        const m = r.int(4, 5)
        const W = [r.pick(['0'.repeat(L), range(1, L).map(() => r.int(0, 1)).join('')])]
        let g = 0
        const want = r.int(3, 5)
        while (W.length < m && g++ < 3000) { const x = range(1, L).map(() => r.int(0, 1)).join(''); if (W.every((y) => hd(x, y) >= want)) W.push(x) }
        if (W.length < m) continue
        const pr = W.flatMap((a, i) => W.slice(i + 1).map((b) => [a, b, hd(a, b)]))
        const d = Math.min(...pr.map((x) => x[2]))
        const det = d - 1
        const cor = Math.floor((d - 1) / 2)
        return {
          t: `A code consists of these ${m} codewords.\n\n${W.map(k).join(', ')}\n\nLet $x$ be the largest number such that every error of up to $x$ bits can be detected, and let $y$ be the largest number such that every error of up to $y$ bits can be corrected (when the code is used only for correction). The value of $10x + y$ is ______.`,
          nat: 10 * det + cor,
          ap: 'Find the smallest Hamming distance d between two codewords. Then the code detects up to d − 1 errors and corrects up to ⌊(d − 1)/2⌋ errors.',
          con: ['Hamming distance', 'Error detection', 'Error correction'],
          st: [['Distances of all pairs', tbl(['Pair', 'Distance'], pr.map((x) => [`${k(x[0])}, ${k(x[1])}`, x[2]]))], ['Minimum distance', `$d = ${d}$.`], ['Detect and correct', `$x = d - 1 = ${det}$ and $y = \\lfloor (d - 1) / 2 \\rfloor = ${cor}$, so $10x + y = ${10 * det + cor}$.`]],
          pit: ['One pair with a small distance decides. All pairs must be compared.'],
          chk: () => {
            const reach = (w, t) => { const out = new Set(); for (let e = 0; e < 2 ** L; e++) { const b = bin(e, L); if ([...b].filter((x) => x === '1').length <= t) out.add((parseInt(w, 2) ^ e)) } return out }
            let x = 0
            while (x < L && W.every((a) => { const s_ = reach(a, x + 1); return W.every((b) => b === a || !s_.has(parseInt(b, 2))) })) x++
            let y = 0
            while (y < L) { const S = W.map((a) => reach(a, y + 1)); if (S.some((a, i) => S.some((b, j) => j > i && [...a].some((z) => b.has(z))))) break; y++ }
            return 10 * x + y
          },
        }
      }
      const RULE = 'The positions are numbered from the left, starting with 1. The bits at positions 1, 2, 4 and 8 (as far as they exist) are check bits, and all others are data bits. The check bit at position $p$ gives even parity over all positions whose binary number contains the power of two $p$ (including position $p$).'
      if (form === 'len') {
        const D = r.pick([16, 20, 26, 30, 32, 48, 57, 60, 64, 100, 120, 128, 200, 240, 256])
        let c = 1
        while (2 ** c < D + c + 1) c++
        const both = r.bool()
        return { t: `A Hamming code corrects any single-bit error in a codeword with ${D} data bits. The smallest possible ${both ? 'length of the codeword in bits' : 'number of check bits'} is ______.`, nat: both ? D + c : c, ap: 'The check bits must be able to name every position of the codeword, and also the case without an error.', con: ['Hamming code', 'Number of check bits'],
          st: [['Condition', `With $c$ check bits there are $${D} + c$ positions and one case without an error, so $2^c \\ge ${D} + c + 1$.`], ['Smallest number', `$c = ${c - 1}$ gives $${2 ** (c - 1)} < ${D + c}$. $c = ${c}$ gives $${2 ** c} \\ge ${D + c + 1}$.${both ? ` The codeword has $${D} + ${c} = ${D + c}$ bits.` : ''}`]], pit: ['The check bits themselves can also be inverted, so they must be counted as positions.'],
          chk: () => { let n = D; let q = 0; while (2 ** q < n + 1) { q++; n = D + q } return both ? n : q } }
      }
      const N = r.pick([7, 11, 12])
      const ps = [1, 2, 4, 8].filter((p) => p <= N)
      const data = range(1, N - ps.length).map(() => r.int(0, 1)).join('')
      const w = Array(N).fill('0')
      let i = 0
      for (let p = 1; p <= N; p++) if (!ps.includes(p)) w[p - 1] = data[i++]
      const s0 = syn(w.join(''))
      for (const p of ps) if (s0 & p) w[p - 1] = '1'
      const cw = w.join('')
      if (!data.includes('1')) continue
      const grp = (p) => range(1, N).filter((q) => q & p)
      if (form === 'enc') {
        const f = (x, j) => x.slice(0, j - 1) + (x[j - 1] === '1' ? '0' : '1') + x.slice(j)
        return { t: `The data bits ${k(data)} are encoded with a Hamming code of length ${N}. ${RULE} The data bits fill the free positions from left to right. Which one of the following is the codeword?`,
          mcq: { c: [cw, 'All parity groups have an even number of ones.'], w: r.shuffle([...ps.map((p) => [f(cw, p), `The group of check bit ${p} has an odd number of ones.`]), [ps.reduce((x, p) => f(x, p), cw), 'This uses odd parity.'], [data + ps.map((p) => cw[p - 1]).join(''), 'The check bits must stand at the positions 1, 2, 4 and 8, not at the end.']]).filter((x) => x[0] !== cw) },
          ap: 'Put the data bits into the free positions. Then choose each check bit so that its group has an even number of ones.', con: ['Hamming code', 'Even parity', 'Check bits'],
          st: [['Place the data bits', `Free positions: ${range(1, N).filter((p) => !ps.includes(p)).join(', ')}. With empty check positions the word is ${k(range(1, N).map((p) => (ps.includes(p) ? '_' : cw[p - 1])).join(''))}.`], ['Check bits', ps.map((p) => `- Position ${p} covers ${grp(p).join(', ')}. The other bits of the group hold ${pl_(grp(p).filter((q) => q !== p && cw[q - 1] === '1').length)}, so the check bit is ${cw[p - 1]}.`).join('\n')], ['Codeword', k(cw)]], pit: ['A check bit at position $p$ covers position $p$ itself, but no other check bit.'],
          chk: () => ps.every((p) => grp(p).filter((q) => cw[q - 1] === '1').length % 2 === 0) }
      }
      const e = r.int(1, N)
      const rx = cw.slice(0, e - 1) + (cw[e - 1] === '1' ? '0' : '1') + cw.slice(e)
      const par = ps.map((p) => grp(p).filter((q) => rx[q - 1] === '1').length)
      const asD = r.bool(0.5)
      const dv = parseInt(data, 2)
      return { t: `A receiver gets the word ${k(rx)} of a Hamming code of length ${N}. ${RULE} Exactly one bit was inverted on the way. ${asD ? `After the correction, the data bits are read from left to right as an unsigned binary number. Its decimal value is` : 'The position of the inverted bit is'} ______.`,
        nat: asD ? dv : e,
        ap: 'Check the parity of each group. Add up the numbers of the check bits whose group has the wrong parity: the sum is the position of the error.', con: ['Hamming code', 'Syndrome', 'Error correction'],
        st: [['Parity groups', tbl(['Check bit', 'Positions', 'Number of ones', 'Parity'], ps.map((p, j) => [p, grp(p).join(', '), par[j], par[j] % 2 ? 'wrong' : 'right']))], ['Position of the error', `$${ps.filter((_, j) => par[j] % 2).join(' + ')}${ps.filter((_, j) => par[j] % 2).length > 1 ? ` = ${e}` : ''}$. So bit ${e} was inverted, and the codeword is ${k(cw)}.`], ...(asD ? [['Data bits', `The free positions hold ${k(data)}, which is ${dv} in decimal.`]] : [])],
        pit: ['If only one group is wrong, the check bit itself was inverted.'],
        chk: () => { for (let q = 1; q <= N; q++) { const x = rx.slice(0, q - 1) + (rx[q - 1] === '1' ? '0' : '1') + rx.slice(q); if (syn(x) === 0) return asD ? parseInt([...x].filter((_, j) => !ps.includes(j + 1)).join(''), 2) : q } return -1 } }
    }
  },
})
function pl_(n) { return `${n} ${n === 1 ? 'one' : 'ones'}` }

/* ── Medium access ── */
F({
  id: 'cn-csmacd', s, tp: 'datalink', m: 2, w: 1.8, tpl: 'cn.csmacd', tags: ['csma-cd', 'minimum-frame-size', 'ethernet', 'propagation-delay'], basis: ['cse-2013-cs-36', 'cse-2016-2-cs-53', 'cse-2018-cs-55', 'cse-2024-2-cs-45'],
  gen(r) {
    const con = ['CSMA/CD', 'Round-trip propagation time', 'Smallest frame size']
    for (;;) {
      const form = r.pick(['size', 'size', 'len', 'len', 'scale', 'back', 'back'])
      const Rt = r.pick([10e6, 20e6, 50e6, 100e6, 200e6, 500e6, 1e9])
      const sp = r.pick([2, 2, 2.5])
      const u = sp * 100 // metres in a microsecond
      const nr = r.pick([0, 0, 1, 2, 4])
      const dr = nr ? r.pick([0.5, 1, 1.5, 2]) : 0
      const rep = nr ? ` There ${nr === 1 ? 'is one repeater' : `are ${nr} repeaters`} on the longest path, and each adds a delay of ${dr} ${dr === 1 ? 'microsecond' : 'microseconds'} in each direction.` : ''
      const pit = ['The signal must travel to the far end and the collision must travel back, so the propagation time counts twice.']
      const ap = 'The sender must still be sending when the news of a collision comes back. So the transmission time of the smallest frame must be at least twice the one-way delay.'
      if (form === 'size') {
        const D = r.int(2, 50) * 100
        const t = D / u + nr * dr
        const bits = (2 * t * Rt) / 1e6
        if (!near(bits) || !near(bits / 8)) continue
        return { t: `A CSMA/CD network has a bit rate of ${rate(Rt)}, and the largest distance between two stations is ${D} m. The signal speed is $${sp} \\times 10^8$ m/s.${rep} The time to detect a collision once it has arrived is negligible. The smallest frame size in bytes for which every collision is detected during the transmission is ______.`, nat: Math.round(bits / 8), ap, con, pit,
          st: [['One-way delay', `$\\frac{${D}}{${sp} \\times 10^8}$ s $= ${n4(D / u)}$ microseconds.${nr ? ` With the repeaters: $${n4(D / u)} + ${nr} \\times ${dr} = ${n4(t)}$ microseconds.` : ''}`], ['Condition', `$\\frac{L}{R} \\ge 2 \\times ${n4(t)}$ microseconds $= ${n4(2 * t)}$ microseconds.`], ['Frame size', `$L = ${rate(Rt).replace(' ', '\\text{ ')}} \\times ${n4(2 * t)}$ microseconds $= ${Math.round(bits)}$ bits $= ${Math.round(bits / 8)}$ bytes.`]],
          chk: () => { let b = Math.max(1, Math.round(bits / 8) - 50); while ((b * 8 * 1e6) / Rt < 2 * t - 1e-9) b++; return b } }
      }
      if (form === 'len') {
        const B = r.pick([64, 100, 125, 200, 250, 500, 512, 1000, 1250, 1500])
        const Tt = (B * 8 * 1e6) / Rt
        const D = (Tt / 2 - nr * dr) * u
        if (!near(D) || D < 50 || D > 20000) continue
        return { t: `A CSMA/CD network has a bit rate of ${rate(Rt)} and a smallest frame size of ${B} bytes. The signal speed is $${sp} \\times 10^8$ m/s.${rep} The time to detect a collision once it has arrived is negligible. The largest distance in metres between two stations for which every collision is detected during the transmission is ______.`, nat: Math.round(D), ap, con, pit,
          st: [['Smallest transmission time', `$\\frac{${B} \\times 8}{${rate(Rt).replace(' ', '\\text{ ')}}} = ${n4(Tt)}$ microseconds.`], ['One-way delay', `At most $${n4(Tt)} / 2 = ${n4(Tt / 2)}$ microseconds.${nr ? ` The repeaters take $${nr} \\times ${dr} = ${n4(nr * dr)}$ microseconds of it, so ${n4(Tt / 2 - nr * dr)} microseconds are left for the cable.` : ''}`], ['Distance', `$${n4(Tt / 2 - nr * dr)} \\times 10^{-6} \\times ${sp} \\times 10^8 = ${Math.round(D)}$ m.`]],
          chk: () => { let x = 0; const step = [1000, 100, 10, 1]; for (const s_ of step) while (2 * ((x + s_) / u + nr * dr) <= Tt + 1e-9) x += s_; return x } }
      }
      if (form === 'scale') {
        const B = r.pick([64, 128, 256, 512])
        const f = r.pick([2, 4, 5, 10])
        const D = r.int(4, 25) * 100
        const g = r.pick([1, 2, 4])
        const nd = (D * g) / f
        if (!near(nd) || g === f) continue
        return { t: `In a CSMA/CD network with a smallest frame size of ${B} bytes, the longest allowed cable is ${D} m. Only the propagation time matters for this limit. The bit rate is now made ${f} times as high, and the smallest frame size is ${g === 1 ? 'left as it is' : `raised to ${B * g} bytes`}. The signal speed does not change. The longest allowed cable in metres is now ______.`, nat: nd, ap: 'The limit comes from L/R = 2D/v. So the longest cable grows with the frame size and falls with the bit rate.', con, pit: ['A higher bit rate makes a frame shorter in time, so the cable must become shorter, not longer.'],
          st: [['Formula', '$\\frac{L}{R} = \\frac{2D}{v}$, so $D = \\frac{vL}{2R}$.'], ['Change', `$L$ is multiplied by ${g} and $R$ by ${f}, so $D$ is multiplied by $\\frac{${g}}{${f}}$.`], ['Result', `$${D} \\times \\frac{${g}}{${f}} = ${nd}$ m.`]], chk: () => { const v = 2e8; const R0 = (v * B * 8) / (2 * D); return (v * B * g * 8) / (2 * R0 * f) } }
      }
      const a = r.int(1, 3)
      const b = r.int(1, 3)
      const what = r.pick(['A', 'B', 'again'])
      const [na, nb] = [2 ** a, 2 ** b]
      let cA = 0, cB = 0, cT = 0
      for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) if (i < j) cA++; else if (j < i) cB++; else cT++
      const c = { A: cA, B: cB, again: cT }[what]
      const v = c / (na * nb)
      if (a === b && a === 1) continue
      const nm = (n) => ['', 'first', 'second', 'third'][n]
      return { t: `Two stations A and B on a CSMA/CD network with binary exponential backoff collide. For A this is the ${nm(a)} collision in a row for its present frame, and for B it is the ${nm(b)} one for its frame. After the $n$th collision, a station chooses a number $K$ from $0, 1, \\dots, 2^n - 1$ with equal probability and waits for $K$ slot times. The station with the smaller $K$ sends without a collision, and equal values lead to a new collision. The probability that ${{ A: 'A sends its frame first without a new collision', B: 'B sends its frame first without a new collision', again: 'the two stations collide again' }[what]} is ______.`,
        nat: { v, dp: 3 }, ap: 'List the values that each station can choose. All pairs are equally likely, so count the pairs with the wanted property.', con: ['CSMA/CD', 'Binary exponential backoff', 'Probability'],
        st: [['Choices', `A chooses from ${na} values (0 to ${na - 1}) and B from ${nb} values (0 to ${nb - 1}). There are $${na} \\times ${nb} = ${na * nb}$ pairs.`], ['Count', `$K_A < K_B$ in ${cA} pairs, $K_A > K_B$ in ${cB} pairs, and $K_A = K_B$ in ${cT} pairs.`], ['Probability', `$\\frac{${c}}{${na * nb}} = ${fx(v, 4)}$.`]],
        pit: ['The number of values depends on the collisions of each station, so the two ranges can be different.'],
        chk: () => { let q = 0; for (let j = 0; j < nb; j++) { const less = Math.min(j, na) / na; const eq = j < na ? 1 / na : 0; q += { A: less, again: eq, B: 1 - less - eq }[what] / nb } return q } }
    }
  },
})
F({
  id: 'cn-aloha', s, tp: 'datalink', m: 2, w: 1.1, tpl: 'cn.aloha', tags: ['slotted-aloha', 'probability', 'throughput'], basis: ['cse-2015-1-cs-29', 'cse-2021-2-cs-54'],
  gen(r) {
    for (;;) {
      const form = r.pick(['any', 'one', 'first', 'two', 'waste', 'exp', 'load'])
      const n = r.int(3, 8)
      const p = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5])
      const q = 1 - p
      const any = n * p * q ** (n - 1)
      const mine = p * q ** (n - 1)
      const pre = `In a slotted ALOHA network ${n} stations always have a frame to send. In each slot every station sends with probability ${p}, independently of the other stations and of the other slots. A slot is successful if exactly one station sends.`
      const com = { con: ['Slotted ALOHA', 'Independent events', 'Success probability'], ap: 'A slot is successful if one station sends and all others stay silent. Multiply these probabilities, and then decide whether any station or one fixed station is meant.', pit: ['For "some station" there are $n$ choices, so the factor $n$ is needed. For one fixed station it is not.'] }
      const S = ['One fixed station', `It sends and the other ${n - 1} stay silent: $${p} \\times ${fx(q)}^{${n - 1}} = ${fx(mine, 5)}$.`]
      const S2 = ['Any station', `$${n} \\times ${fx(mine, 5)} = ${fx(any, 5)}$.`]
      const brute = (f) => { let t = 0; for (let m = 0; m < 2 ** n; m++) { const on = range(0, n - 1).filter((i) => (m >> i) & 1); if (f(on)) t += p ** on.length * q ** (n - on.length) } return t }
      if (form === 'any') return { ...com, t: `${pre} The probability that a given slot is successful is ______.`, nat: { v: any, dp: 3 }, st: [S, S2], chk: () => brute((o) => o.length === 1) }
      if (form === 'one') { if (mine < 0.01) continue; return { ...com, t: `${pre} The probability that a given station A sends successfully in a given slot is ______.`, nat: { v: mine, dp: 3 }, st: [['A sends', `The probability is ${p}.`], ['The others are silent', `$${fx(q)}^{${n - 1}} = ${fx(q ** (n - 1), 5)}$.`], ['Both', `$${p} \\times ${fx(q ** (n - 1), 5)} = ${fx(mine, 5)}$.`]], chk: () => brute((o) => o.length === 1 && o[0] === 0) } }
      if (form === 'waste') { const v = 1 - any - q ** n; if (v < 0.01) continue; return { ...com, t: `${pre} The probability that a given slot is lost because of a collision (two or more stations send) is ______.`, nat: { v, dp: 3 }, ap: 'A slot is empty, successful or lost in a collision. Subtract the first two probabilities from 1.', st: [['Empty slot', `$${fx(q)}^{${n}} = ${fx(q ** n, 5)}$.`], ['Successful slot', `$${n} \\times ${p} \\times ${fx(q)}^{${n - 1}} = ${fx(any, 5)}$.`], ['Collision', `$1 - ${fx(q ** n, 5)} - ${fx(any, 5)} = ${fx(v, 5)}$.`]], pit: ['An empty slot is wasted too, but not because of a collision.'], chk: () => brute((o) => o.length > 1) } }
      if (form === 'first') { const j = r.int(2, 4); const who = r.bool(); const x = who ? any : mine; const v = (1 - x) ** (j - 1) * x; if (v < 0.02) continue; return { ...com, t: `${pre} The probability that the first success ${who ? 'of any station' : 'of a given station A'} happens in slot ${j} (the slots are numbered from 1) is ______.`, nat: { v, dp: 3 }, st: [S, ...(who ? [S2] : []), ['First success', `The first ${j - 1 === 1 ? 'slot fails' : `${j - 1} slots fail`} and slot ${j} succeeds: $(1 - ${fx(x, 5)})${j > 2 ? `^{${j - 1}}` : ''} \\times ${fx(x, 5)} = ${fx(v, 4)}$.`]], chk: () => { let t = brute((o) => o.length === 1 && (who || o[0] === 0)); let f = t; for (let i = 1; i < j; i++) f *= 1 - t; return f } } }
      if (form === 'exp') { const v = 1 / mine; if (v > 80) continue; return { ...com, t: `${pre} The expected number of slots up to and including the first successful transmission of a given station A is ______.`, nat: num(v, 2), st: [S, ['Expected number of slots', `The number of slots until the first success has a geometric distribution, so its mean is $\\frac{1}{${fx(mine, 5)}} = ${fx(v, 2)}$.`]], chk: () => { const t = brute((o) => o.length === 1 && o[0] === 0); let e = 0; let c = 1; for (let i = 1; i < 20000; i++) { e += c; c *= 1 - t } return e } } }
      if (form === 'load') {
        const G = r.pick([0.25, 0.5, 0.75, 1, 1.5, 2])
        const pure = r.bool()
        const v = G * Math.exp(-(pure ? 2 : 1) * G)
        return { con: ['ALOHA', 'Offered load', 'Poisson distribution'], t: `Very many stations use ${pure ? 'pure' : 'slotted'} ALOHA with frames of equal length. New and repeated transmissions together form a Poisson process with an average of ${G} ${G === 1 ? 'transmission' : 'transmissions'} in one frame time. The expected number of successful transmissions in one frame time is ______.`, nat: { v, dp: 3 },
          ap: `A transmission succeeds if no other one starts in its vulnerable time. This time is ${pure ? 'two frame times in pure ALOHA' : 'one slot in slotted ALOHA'}.`,
          st: [['Vulnerable time', pure ? 'A frame collides with any frame that starts less than one frame time before or after its own start. So the vulnerable time is two frame times.' : 'A frame collides only with frames sent in the same slot. So the vulnerable time is one frame time.'], ['Probability of success', `No other transmission in this time: $e^{-${fx((pure ? 2 : 1) * G)}} = ${fx(Math.exp(-(pure ? 2 : 1) * G), 5)}$.`], ['Throughput', `$${G} \\times ${fx(Math.exp(-(pure ? 2 : 1) * G), 5)} = ${fx(v, 4)}$.`]],
          pit: ['Pure ALOHA has $S = Ge^{-2G}$ and slotted ALOHA has $S = Ge^{-G}$.'],
          chk: () => { const n_ = 4e6; const x = G / n_; return n_ * x * (1 - x) ** ((n_ - 1) * (pure ? 2 : 1)) } }
      }
      const pa = r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6])
      const pb = r.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6])
      const pc = r.pick([0.1, 0.2, 0.3, 0.4, 0.5])
      if (pa === pb || pb === pc) continue
      const P = [pa, pb, pc]
      const x = P.map((_, i) => P.reduce((m, y, j) => m * (i === j ? y : 1 - y), 1))
      const v = sum(x)
      return { ...com, t: `Three stations A, B and C use slotted ALOHA and always have a frame to send. In each slot they send with the probabilities ${pa}, ${pb} and ${pc}, independently of each other. A slot is successful if exactly one station sends. The probability that a given slot is successful is ______.`, nat: { v, dp: 3 }, st: [['One station at a time', `- Only A: $${pa} \\times ${fx(1 - pb)} \\times ${fx(1 - pc)} = ${fx(x[0], 4)}$\n- Only B: $${fx(1 - pa)} \\times ${pb} \\times ${fx(1 - pc)} = ${fx(x[1], 4)}$\n- Only C: $${fx(1 - pa)} \\times ${fx(1 - pb)} \\times ${pc} = ${fx(x[2], 4)}$`], ['Sum', `The three cases exclude each other: $${x.map((y) => fx(y, 4)).join(' + ')} = ${fx(v, 4)}$.`]], pit: ['The probabilities of sending must not simply be added, because two stations can send in the same slot.'], chk: () => { let t = 0; for (let m = 0; m < 8; m++) if ([1, 2, 4].includes(m)) t += P.reduce((a, y, j) => a * ((m >> j) & 1 ? y : 1 - y), 1); return t } }
    }
  },
})
