@@ task
Write `hops(t)`: given the browser's own timing record of one page visit, say where its time went. The record is the one `performance.getEntriesByType('navigation')[0]` gives (W3C Navigation Timing Level 2): times in milliseconds from the start of the visit.

Return an object with five whole numbers of milliseconds, in this order:

- `dns`: looking up the address, `domainLookupEnd − domainLookupStart`;
- `tcp`: opening the connection, from `connectStart` to `secureConnectionStart` when there is a secure handshake, else to `connectEnd`;
- `tls`: the secure handshake, `connectEnd − secureConnectionStart`, or 0 when there is none;
- `wait`: from sending the request to the first byte of the answer, `responseStart − requestStart`;
- `download`: the rest of the answer, `responseEnd − responseStart`.

`secureConnectionStart` is 0 when the page was not loaded over HTTPS. When the browser reused a connection it already had, `connectStart` equals `connectEnd` and nothing was spent on either handshake: `tcp` and `tls` are 0. Round each value to the nearest whole millisecond, and never return a negative number. A record whose timings the browser hid has zeros where the times would be: every hop is then 0.

This is the module's lab: in lesson 00-01 you run it on your own visit to this page.

@@ test fresh-https-example
A first visit over HTTPS: every hop has a time.

@@ test reused-example
A visit on a connection the browser already had: no address lookup and no handshakes.

@@ test fresh-https
A first visit over HTTPS splits its time into all five hops.

@@ test plain-http
A visit over plain HTTP has no secure handshake: its connection time is all TCP.

@@ test reused-connection
A reused connection spends nothing on the TCP or TLS handshakes.

@@ test cached-dns
An address already known costs no lookup time.

@@ test whole-milliseconds
Times with fractions of a millisecond are rounded to the nearest whole one.

@@ test hidden-timings
A record whose timings the browser hid (zeros) gives 0 for every hop.
