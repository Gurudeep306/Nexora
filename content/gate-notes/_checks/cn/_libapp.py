"""Tools for the application layer lessons: a message-level simulator of DNS, HTTP and FTP.

Nothing here uses a formula. Messages leave, travel for half an RTT and arrive, and the clock is read at the end.
The formulas of the lessons are compared with these runs in app_formulas.py. One unit of time is one RTT.
"""
import heapq
from fractions import Fraction as F

HALF = F(1, 2)


class Clock:
    """Events in time order; an event is a function called at its time."""

    def __init__(self):
        self.now, self._heap, self._n, self.log = F(0), [], 0, []

    def at(self, delay, do):
        self._n += 1
        heapq.heappush(self._heap, (self.now + delay, self._n, do))

    def run(self):
        while self._heap:
            self.now, _, do = heapq.heappop(self._heap)
            do()
        return self.now

    def send(self, who, what, arrive, extra=0):
        """A message: written to the log when it leaves, `arrive` runs half an RTT (and its sending time) later."""
        self.log.append((self.now, who, what))
        self.at(HALF + extra, arrive)


def resolve(zones, cached=0, resolver_away=False):
    """Iterative lookup through `zones` (root first). `cached`: how many zones from the root the resolver can skip.
    Returns (time, query-response pairs made by the resolver)."""
    clock, pairs = Clock(), []
    todo = list(zones[cached:])

    def ask():
        if not todo:
            if resolver_away:
                clock.send("resolver", "answer", lambda: None)
            return
        zone = todo.pop(0)
        pairs.append(zone)
        clock.send("resolver", f"query {zone}", lambda: clock.send(zone, "referral or answer", ask))

    if resolver_away:
        clock.send("host", "query", ask)
    else:
        ask()
    return clock.run(), len(pairs)


def fetch(objects, persistent, connections=1, pipelining=False, size=0):
    """Fetch one HTML file and then `objects` small objects from one server.

    `size` is the sending time of each file (the HTML too), counted per connection: nothing is shared.
    Returns (time, TCP connections opened, HTTP requests sent, log)."""
    clock = Clock()
    waiting, opened, requests = [], [0], [0]
    HTML = "HTML"

    def open_connection(first=None):
        opened[0] += 1
        clock.send("browser", "SYN", lambda: clock.send("server", "SYN+ACK", lambda: free(first)))

    def free(name=None):
        """The connection may carry a request now."""
        batch = [name] if name else []
        while waiting and (not batch or pipelining):
            batch.append(waiting.pop(0))
        for i, x in enumerate(batch):
            requests[0] += 1
            last = i == len(batch) - 1
            # Pipelined answers leave the server one after the other, in the order of the requests.
            clock.send("browser", f"GET {x}", lambda x=x, last=last, i=i: clock.send("server", f"200 {x}", lambda: got(x, last), size * (i + 1)))

    def got(name, last):
        if name == HTML:
            waiting.extend(range(1, objects + 1))
            if persistent:
                free()
                for _ in range(min(connections - 1, len(waiting))):
                    open_connection()
            else:
                for _ in range(min(connections, len(waiting))):
                    open_connection(waiting.pop(0))
        elif last and persistent:
            free()
        elif last and waiting:
            open_connection(waiting.pop(0))

    open_connection(HTML)
    return clock.run(), opened[0], requests[0], clock.log


def base64_chars(n):
    """Characters of n bytes in Base64, encoded for real, without line breaks."""
    import base64
    return len(base64.b64encode(bytes(n)))


def ftp_connections(transfers):
    """TCP connections of one FTP session in stream mode: the closing of a data connection marks the end of a file,
    so every listing, download and upload has its own. Runs the session command by command."""
    opened = ["control"]
    for t in transfers:
        assert t in ("LIST", "RETR", "STOR")
        opened.append(f"data {t}")
    return len(opened)


def port_command(ip, port):
    return "PORT " + ",".join(ip.split(".") + [str(port // 256), str(port % 256)])


def zones_of(name):
    """Every part right of the host as a zone of its own, root first."""
    parts = name.split(".")
    return ["."] + [".".join(parts[-i:]) for i in range(1, len(parts))]


class Resolver:
    """Remembers every referral and every answer for its TTL. ask() returns the zones it had to ask."""

    def __init__(self, ns=10**9, a=10**9, zones=zones_of):
        self.ns, self.a, self.zones, self.known = ns, a, zones, {}

    def ask(self, name, at=0, type="A"):
        live = {k for k, until in self.known.items() if until > at}
        if (type, name) in live:
            return []
        zones = self.zones(name)
        start = max([i for i, z in enumerate(zones) if ("NS", z) in live], default=0)
        for z in zones[start + 1:]:
            self.known["NS", z] = at + self.ns
        self.known[type, name] = at + self.a
        return zones[start:]


class Practice:
    """The practice questions of a lesson; every one must be worked out."""

    def __init__(self, folder, lesson):
        import json
        import os
        from cnlib import ROOT
        path = os.path.join(ROOT, "content/gate-notes/cn", folder, "practice.json")
        self.all = {q["id"][-6:]: q for q in json.load(open(path, encoding="utf-8")) if q["id"][-6:].startswith(lesson)}
        self.left = set(self.all)

    def is_(self, k, answer):
        """answer: a number, or {letter: holds} for every option."""
        q = self.all[k]
        if isinstance(answer, dict):
            assert set(answer) == {o["l"] for o in q["options"]}, k
            got = [x for x, ok in answer.items() if ok]
            answer = got if q["type"] == "MSQ" else got[0] if len(got) == 1 else got
        assert q["answer"] == answer, f"{k}: the file says {q['answer']}, worked out {answer}"
        for w in q["common_wrong"]:
            assert str(w["answer"]) != str(answer) and w["why"], f"{k}: a wrong answer that is right"
        self.left.discard(k)

    def done(self):
        assert not self.left, f"not worked out: {sorted(self.left)}"
        print(f"{len(self.all)} practice questions worked out")
