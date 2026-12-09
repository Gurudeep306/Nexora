/*
  nexora:server — the course's server framework (CONTRACTS.md C4, ENGINES.md §1).

  Plain JavaScript with no browser-only or engine-only parts, so the same file
  runs inside jsrun (every step of a lesson's server recorded) and in real
  Node (the lab server, and the test that both answer the same, byte for
  byte). Its surface follows the widely used Express style, written from that
  style's public documentation: app.get/post/put/patch/delete/options/use,
  req.method/path/url/params/query/headers/header()/cookies/body,
  res.status/header/cookie/send/json/redirect. Anything else on req or res
  fails with a message naming what is supported.

  It needs nothing from the platform: URL parsing, form decoding, UTF-8 and
  base64 are written here (QuickJS has no URL, URLSearchParams or
  TextEncoder), so both places compute the same bytes.

  Events, when the host provides globalThis.__nxk (jsrun does; Node does not):
  http.request, route.match, mw.enter, mw.exit, handler.enter, db.*,
  http.response, error.thrown, error.handled.
*/

// ---------------------------------------------------------------- events

function emit(kind, data, cause) {
  var k = globalThis.__nxk
  if (typeof k === 'function') k(kind, JSON.stringify(data), cause || '')
}

// ---------------------------------------------------------------- bytes

var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

/** UTF-8 bytes of a string (unpaired surrogates become U+FFFD, as TextEncoder does). */
export function utf8Encode(s) {
  var out = []
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i)
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      var d = s.charCodeAt(i + 1)
      if (d >= 0xdc00 && d <= 0xdfff) {
        c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00)
        i++
      } else c = 0xfffd
    } else if (c >= 0xd800 && c <= 0xdfff) c = 0xfffd
    if (c < 0x80) out.push(c)
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63))
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
  }
  return new Uint8Array(out)
}

/**
 * A string from UTF-8 bytes, by the UTF-8 decoder of the WHATWG Encoding
 * Standard (§4.1.1 "UTF-8 decoder", replacement mode), so bad bytes become
 * U+FFFD exactly where a browser's TextDecoder puts them.
 */
export function utf8Decode(b) {
  var out = ''
  var cp = 0
  var seen = 0
  var needed = 0
  var lower = 0x80
  var upper = 0xbf
  for (var i = 0; i <= b.length; i++) {
    if (i === b.length) {
      if (needed) out += '\ufffd'
      break
    }
    var byte = b[i]
    if (needed === 0) {
      if (byte <= 0x7f) out += String.fromCharCode(byte)
      else if (byte >= 0xc2 && byte <= 0xdf) {
        needed = 1
        cp = byte & 0x1f
      } else if (byte >= 0xe0 && byte <= 0xef) {
        if (byte === 0xe0) lower = 0xa0
        if (byte === 0xed) upper = 0x9f
        needed = 2
        cp = byte & 0xf
      } else if (byte >= 0xf0 && byte <= 0xf4) {
        if (byte === 0xf0) lower = 0x90
        if (byte === 0xf4) upper = 0x8f
        needed = 3
        cp = byte & 0x7
      } else out += '\ufffd'
      continue
    }
    if (byte < lower || byte > upper) {
      cp = needed = seen = 0
      lower = 0x80
      upper = 0xbf
      out += '\ufffd'
      i-- // the byte is read again (the standard "prepends" it to the stream)
      continue
    }
    lower = 0x80
    upper = 0xbf
    cp = (cp << 6) | (byte & 0x3f)
    seen++
    if (seen !== needed) continue
    out += String.fromCodePoint(cp)
    cp = needed = seen = 0
  }
  return out
}

export function base64Encode(b) {
  var out = ''
  for (var i = 0; i < b.length; i += 3) {
    var n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0)
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < b.length ? B64[(n >> 6) & 63] : '=') + (i + 2 < b.length ? B64[n & 63] : '=')
  }
  return out
}

export function base64Decode(s) {
  var clean = s.replace(/=+$/, '')
  var out = []
  var buf = 0
  var bits = 0
  for (var i = 0; i < clean.length; i++) {
    var v = B64.indexOf(clean[i])
    if (v < 0) throw new TypeError('base64: invalid character')
    buf = (buf << 6) | v
    bits += 6
    if (bits >= 8) {
      bits -= 8
      out.push((buf >> bits) & 255)
    }
  }
  return new Uint8Array(out)
}

// ---------------------------------------------------------------- URLs and forms

function decodeComponent(s) {
  try {
    return decodeURIComponent(s)
  } catch (e) {
    return s
  }
}

/** application/x-www-form-urlencoded (and query strings): '+' is a space; the first value of a repeated name wins. */
export function parseForm(s) {
  var out = {}
  if (!s) return out
  var parts = s.split('&')
  for (var i = 0; i < parts.length; i++) {
    if (!parts[i]) continue
    var eq = parts[i].indexOf('=')
    var name = decodeComponent((eq < 0 ? parts[i] : parts[i].slice(0, eq)).replace(/\+/g, ' '))
    var value = eq < 0 ? '' : decodeComponent(parts[i].slice(eq + 1).replace(/\+/g, ' '))
    if (!Object.prototype.hasOwnProperty.call(out, name)) out[name] = value
  }
  return out
}

/** Splits an absolute or path URL into path and query string. */
export function splitUrl(url) {
  var rest = url.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\/[^/?#]*/, '')
  var hash = rest.indexOf('#')
  if (hash >= 0) rest = rest.slice(0, hash)
  var q = rest.indexOf('?')
  var path = q < 0 ? rest : rest.slice(0, q)
  return { path: path || '/', search: q < 0 ? '' : rest.slice(q + 1) }
}

export function parseCookies(header) {
  var out = {}
  if (!header) return out
  var parts = header.split(';')
  for (var i = 0; i < parts.length; i++) {
    var eq = parts[i].indexOf('=')
    if (eq < 0) continue
    var name = parts[i].slice(0, eq).trim()
    var value = parts[i].slice(eq + 1).trim()
    if (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') value = value.slice(1, -1)
    if (name && !Object.prototype.hasOwnProperty.call(out, name)) out[name] = decodeComponent(value)
  }
  return out
}

// ---------------------------------------------------------------- routes

/** '/orders/:id' → a matcher giving { id } (segments match one path segment, decoded). */
function compile(pattern) {
  var names = []
  var src = pattern
    .split('/')
    .map(function (seg) {
      if (seg.charAt(0) === ':') {
        names.push(seg.slice(1))
        return '([^/]+)'
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    })
    .join('/')
  var re = new RegExp('^' + src + '/?$')
  return function (path) {
    var m = re.exec(path)
    if (!m) return null
    var params = {}
    for (var i = 0; i < names.length; i++) params[names[i]] = decodeComponent(m[i + 1])
    return params
  }
}

var REQ_FIELDS = ['method', 'path', 'url', 'params', 'query', 'headers', 'header', 'cookies', 'body']
var RES_FIELDS = ['status', 'header', 'cookie', 'send', 'json', 'redirect', 'statusCode', 'headersSent']

function guard(target, kind, fields) {
  if (typeof Proxy !== 'function') return target
  return new Proxy(target, {
    get: function (t, key) {
      if (typeof key !== 'string' || key in t || key === 'then' || key === 'toJSON' || key === 'constructor') return t[key]
      throw new TypeError(kind + '.' + key + ' is not supported by the course\'s server (nexora:server). ' + kind + ' has: ' + fields.join(', ') + '.')
    },
  })
}

var STATUS_TEXT = {
  200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified',
  307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found',
  405: 'Method Not Allowed', 409: 'Conflict', 413: 'Content Too Large', 415: 'Unsupported Media Type', 422: 'Unprocessable Content',
  429: 'Too Many Requests', 500: 'Internal Server Error', 503: 'Service Unavailable',
}
export function statusText(code) {
  return STATUS_TEXT[code] || ''
}

function serializeCookie(name, value, o) {
  var s = name + '=' + encodeURIComponent(String(value))
  o = o || {}
  if (o.maxAge !== undefined) s += '; Max-Age=' + Math.floor(o.maxAge)
  if (o.domain) s += '; Domain=' + o.domain
  s += '; Path=' + (o.path || '/')
  if (o.httpOnly) s += '; HttpOnly'
  if (o.secure) s += '; Secure'
  if (o.sameSite) s += '; SameSite=' + o.sameSite
  return s
}

// ---------------------------------------------------------------- the app

var current = null

export function server() {
  var layers = []
  function add(method, path, handlers) {
    if (typeof path !== 'string') throw new TypeError('app.' + (method || 'use') + '(path, ...handlers): the path comes first')
    if (!handlers.length) throw new TypeError('app.' + method + "('" + path + "'): give at least one handler")
    for (var i = 0; i < handlers.length; i++) if (typeof handlers[i] !== 'function') throw new TypeError('app.' + method + "('" + path + "'): every handler must be a function")
    layers.push({ method: method, path: path, match: compile(path), handlers: handlers })
  }
  var app = {
    get: function (p) { add('GET', p, [].slice.call(arguments, 1)) },
    post: function (p) { add('POST', p, [].slice.call(arguments, 1)) },
    put: function (p) { add('PUT', p, [].slice.call(arguments, 1)) },
    patch: function (p) { add('PATCH', p, [].slice.call(arguments, 1)) },
    delete: function (p) { add('DELETE', p, [].slice.call(arguments, 1)) },
    options: function (p) { add('OPTIONS', p, [].slice.call(arguments, 1)) },
    use: function () {
      var hs = [].slice.call(arguments)
      for (var i = 0; i < hs.length; i++) if (typeof hs[i] !== 'function') throw new TypeError('app.use(...handlers): every handler must be a function (paths in use() are not supported)')
      layers.push({ method: null, path: null, match: null, handlers: hs })
    },
  }
  Object.defineProperty(app, '__layers', { value: layers, enumerable: false })
  current = app
  return app
}

// ---------------------------------------------------------------- stores

// A store's rows live in the current scope. The Sandbox keeps one scope for the
// app's life. The lab server (src/engineering/lab.js) gives each visitor their
// own scope with __useScope, so one copy of an app serves many visitors apart.
var handles = {}
var scope = {}
var rowLimit = 0

/** For the lab server only: make `s` the current scope (and cap each store at `limit` rows, oldest dropped). Returns the previous scope. */
export function __useScope(s, limit) {
  var prev = scope
  scope = s
  rowLimit = limit || 0
  return prev
}

function data(name) {
  if (!Object.prototype.hasOwnProperty.call(scope, name)) scope[name] = { rows: {}, order: [], next: 0 }
  return scope[name]
}

function trim(d) {
  while (rowLimit && d.order.length > rowLimit) delete d.rows[d.order.shift()]
}

export function store(name) {
  if (typeof name !== 'string' || !name) throw new TypeError("store(name): give the store a name, e.g. store('orders')")
  if (handles[name]) return handles[name]
  var copy = function (v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)) }
  var has = function (d, id) { return Object.prototype.hasOwnProperty.call(d.rows, id) }
  var s = {
    insert: function (value) {
      var d = data(name)
      d.next++
      var row = copy(value)
      row.id = String(d.next)
      d.rows[row.id] = row
      d.order.push(row.id)
      trim(d)
      emit('db.insert', { store: name, id: row.id, row: row }, 'http.request')
      return copy(row)
    },
    get: function (id) {
      var d = data(name)
      var row = has(d, String(id)) ? d.rows[String(id)] : undefined
      emit('db.get', { store: name, id: String(id), found: row !== undefined }, 'http.request')
      return copy(row)
    },
    list: function () {
      var d = data(name)
      emit('db.list', { store: name, count: d.order.length }, 'http.request')
      return d.order.map(function (id) { return copy(d.rows[id]) })
    },
    update: function (id, patch) {
      var d = data(name)
      var key = String(id)
      if (!has(d, key)) throw new Error("store('" + name + "').update: no row with id " + key)
      var p = copy(patch) || {}
      for (var k in p) if (k !== 'id') d.rows[key][k] = p[k]
      emit('db.update', { store: name, id: key, row: copy(d.rows[key]) }, 'http.request')
    },
    remove: function (id) {
      var d = data(name)
      var key = String(id)
      var had = has(d, key)
      if (had) {
        delete d.rows[key]
        d.order.splice(d.order.indexOf(key), 1)
      }
      emit('db.remove', { store: name, id: key, found: had }, 'http.request')
    },
    set: function (key, value) {
      var d = data(name)
      var k = String(key)
      if (!has(d, k)) d.order.push(k)
      var row = copy(value)
      d.rows[k] = row
      trim(d)
      emit('db.set', { store: name, key: k, row: row }, 'http.request')
    },
  }
  handles[name] = s
  return s
}

// ---------------------------------------------------------------- one request

/**
 * Answers one request: { method, url, headers: [[name, value]…], body: base64 }
 * → { status, headers: [[name, value]…], body: base64 }. The same function runs
 * in jsrun (called by the Sandbox as a task) and in Node (the lab server).
 */
export function __dispatch(request) {
  var app = current
  if (!app) throw new Error('no app: server.js must call server() (import { server } from "nexora:server")')
  var headers = {}
  var reqHeaders = request.headers || []
  for (var i = 0; i < reqHeaders.length; i++) {
    var hn = String(reqHeaders[i][0]).toLowerCase()
    headers[hn] = Object.prototype.hasOwnProperty.call(headers, hn) ? headers[hn] + ', ' + reqHeaders[i][1] : String(reqHeaders[i][1])
  }
  var bytes = base64Decode(request.body || '')
  var text = utf8Decode(bytes)
  var u = splitUrl(request.url)
  emit('http.request', { method: request.method, url: request.url, path: u.path, headers: reqHeaders, body: text })

  var ctype = (headers['content-type'] || '').split(';')[0].trim().toLowerCase()
  var body = {}
  var bodyError = null
  if (bytes.length) {
    if (ctype === 'application/x-www-form-urlencoded') body = parseForm(text)
    else if (ctype === 'application/json') {
      try {
        body = JSON.parse(text)
      } catch (e) {
        bodyError = e
      }
    } else body = text
  }

  var req = {
    method: request.method,
    url: u.path + (u.search ? '?' + u.search : ''),
    path: u.path,
    params: {},
    query: parseForm(u.search),
    headers: headers,
    cookies: parseCookies(headers.cookie),
    body: body,
    header: function (name) {
      var v = headers[String(name).toLowerCase()]
      return v === undefined ? undefined : v
    },
  }

  return new Promise(function (resolve) {
    var status = 200
    var outHeaders = []
    var finished = false
    var setHeader = function (name, value) {
      var lower = String(name).toLowerCase()
      outHeaders = outHeaders.filter(function (h) { return h[0].toLowerCase() !== lower || lower === 'set-cookie' })
      outHeaders.push([String(name), String(value)])
    }
    var hasHeader = function (lower) {
      return outHeaders.some(function (h) { return h[0].toLowerCase() === lower })
    }
    var finish = function (payload) {
      if (finished) throw new Error('the response was already sent (res.send or res.json was called twice)')
      finished = true
      res.headersSent = true
      var outBytes = typeof payload === 'string' ? utf8Encode(payload) : payload instanceof Uint8Array ? payload : new Uint8Array(0)
      if (status !== 204 && status !== 304) setHeaderIfMissing('Content-Length', String(outBytes.length))
      else outBytes = new Uint8Array(0)
      var raw = base64Encode(outBytes)
      var out = { status: status, headers: outHeaders, body: raw }
      emit('http.response', { status: status, reason: statusText(status), headers: outHeaders, body: utf8Decode(outBytes), raw: raw }, 'http.request')
      resolve(out)
    }
    var setHeaderIfMissing = function (name, value) {
      if (!hasHeader(name.toLowerCase())) outHeaders.push([name, value])
    }
    var res = {
      statusCode: 200,
      headersSent: false,
      status: function (code) {
        if (typeof code !== 'number' || code < 100 || code > 599 || Math.floor(code) !== code) throw new RangeError('res.status(code): a status is a whole number from 100 to 599, got ' + code)
        status = code
        res.statusCode = code
        return gres
      },
      header: function (name, value) {
        setHeader(name, value)
        return gres
      },
      cookie: function (name, value, options) {
        outHeaders.push(['Set-Cookie', serializeCookie(name, value, options)])
        return gres
      },
      send: function (payload) {
        if (payload === undefined || payload === null) payload = ''
        if (typeof payload === 'number' || typeof payload === 'boolean') payload = String(payload)
        if (typeof payload === 'string') setHeaderIfMissing('Content-Type', 'text/html; charset=utf-8')
        else if (payload instanceof Uint8Array) setHeaderIfMissing('Content-Type', 'application/octet-stream')
        else if (typeof payload === 'object') return res.json(payload)
        finish(payload)
      },
      json: function (value) {
        setHeaderIfMissing('Content-Type', 'application/json; charset=utf-8')
        finish(JSON.stringify(value === undefined ? null : value))
      },
      redirect: function (code, location) {
        if (typeof code !== 'number') throw new TypeError('res.redirect(status, location): the status comes first, e.g. res.redirect(303, "/orders/1")')
        res.status(code)
        setHeader('Location', location)
        finish('')
      },
    }
    var gres = guard(res, 'res', RES_FIELDS)
    var greq = guard(req, 'req', REQ_FIELDS)

    // The chain: every layer whose method and path match, in order; errors skip to error handlers (4 arguments).
    var chain = []
    var matchedRoute = false
    for (var li = 0; li < app.__layers.length; li++) {
      var layer = app.__layers[li]
      if (layer.method === null) {
        for (var hi = 0; hi < layer.handlers.length; hi++) chain.push({ kind: 'mw', fn: layer.handlers[hi], index: chain.length })
        continue
      }
      if (layer.method !== request.method) continue
      var params = layer.match(u.path)
      if (!params) continue
      matchedRoute = true
      for (var h = 0; h < layer.handlers.length; h++) chain.push({ kind: h === layer.handlers.length - 1 ? 'handler' : 'mw', fn: layer.handlers[h], route: layer.method + ' ' + layer.path, params: params, index: chain.length })
    }

    var fail = function (err) {
      emit('error.thrown', { name: String((err && err.name) || 'Error'), message: String((err && err.message) || err) }, 'http.request')
    }
    var step = function (i, err) {
      if (finished) return
      if (i >= chain.length) {
        if (err) {
          status = typeof err.status === 'number' ? err.status : 500
          res.statusCode = status
          setHeader('Content-Type', 'text/plain; charset=utf-8')
          finish(statusText(status) || 'Error')
        } else {
          status = 404
          res.statusCode = 404
          setHeader('Content-Type', 'text/plain; charset=utf-8')
          finish('Cannot ' + request.method + ' ' + u.path)
        }
        return
      }
      var item = chain[i]
      var isErrorHandler = item.fn.length === 4
      if (err ? !isErrorHandler : isErrorHandler) return step(i + 1, err)
      var name = item.fn.name || '(anonymous)'
      if (item.route) {
        req.params = item.params
        if (i === 0 || chain[i - 1].route !== item.route) emit('route.match', { route: item.route, params: item.params }, 'http.request')
      }
      var called = false
      var next = function (e) {
        if (called) return
        called = true
        emit('mw.exit', { name: name, index: i }, 'mw.enter')
        step(i + 1, e === undefined || e === null || e === 'route' ? err && !isErrorHandler ? err : undefined : e)
      }
      if (item.kind === 'handler') emit('handler.enter', { name: name, route: item.route }, 'route.match')
      else emit('mw.enter', { name: name, index: i }, 'http.request')
      if (err) emit('error.handled', { name: name, message: String(err.message || err) }, 'error.thrown')
      try {
        var r = isErrorHandler ? item.fn(err, greq, gres, next) : item.fn(greq, gres, next)
        if (r && typeof r.then === 'function') {
          r.then(undefined, function (e) {
            fail(e)
            if (!called) {
              called = true
              step(i + 1, e)
            }
          })
        }
      } catch (e) {
        fail(e)
        if (!called) {
          called = true
          step(i + 1, e)
        }
      }
    }
    if (bodyError) {
      fail(bodyError)
      status = 400
      res.statusCode = 400
      setHeader('Content-Type', 'text/plain; charset=utf-8')
      finish('Bad Request: the JSON body could not be read')
      return
    }
    void matchedRoute
    step(0, undefined)
  })
}
