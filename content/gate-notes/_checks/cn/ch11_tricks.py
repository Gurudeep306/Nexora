"""Chapter 11: every trick is proved where it works and where it is said to fail, every folded example is worked out."""
import random
import struct
from fractions import Fraction as F
from math import ceil

import ch11_dns as D
import ch11_http as H
import ch11_mail as M
import ch11_present as S
import ch11_protocols as P
from _libapp import Resolver, base64_chars, fetch, ftp_connections, port_command, resolve, zones_of
from _tricks import finish, proves

r = random.Random(11)
time = lambda *a, **k: fetch(*a, **k)[0]

# ---------------------------------------------------------------- 01 protocols


@proves("trick-surest", "it-2005-cs-25", "it-2006-cs-18", "ex-words-same", "ex-words-web", "ex-words-codes")
def one_sure_word_decides():
    """RCPT, HEAD, HELO and PORT belong to one protocol each; USER, PASS, RETR, DELE and QUIT do not. +OK is POP3 alone."""
    assert [P.who(c) for c in ("RCPT", "HEAD", "HELO", "PORT")] == [{"SMTP"}, {"HTTP"}, {"SMTP"}, {"FTP"}]
    a = {"A": "HTTP SMTP FTP", "B": "FTP HTTP SMTP", "C": "HTTP FTP SMTP", "D": "SMTP HTTP FTP"}
    left = [k for k, v in a.items() if v.split()[2] == "SMTP"]
    assert left == ["B", "C"] and [k for k in left if a[k].split()[1] == "HTTP"] == ["B"]
    b = {"A": "FTP", "B": "TELNET", "C": "HTTP", "D": "SMTP"}
    assert [k for k, first in b.items() if first in P.who("HELO")] == ["D"]
    assert all(len(P.who(c)) > 1 for c in ("USER", "PASS", "RETR", "DELE", "QUIT"))
    assert [p for p, says in P.FIRST.items() if says and not says[0].isdigit()] == ["POP3"]


class Server:
    """Answers a request only if it knows the client, unless the request says all by itself."""

    def __init__(self, stateful):
        self.stateful, self.known = stateful, set()

    def login(self, who):
        self.known.add(who)

    def answers(self, who):
        return not self.stateful or who in self.known


@proves("trick-restart", "ex-facts-forget", "ex-facts-restart", "cse-2016-1-cs-25", "it-2007-cs-69")
def a_restart_shows_state():
    """After a restart a stateful server refuses the next request, a stateless one answers; so may any of several equal servers."""
    for name, stateful in P.STATE.items():
        old = Server(stateful)
        old.login("asha")
        assert old.answers("asha")
        assert Server(stateful).answers("asha") == (name in ("HTTP", "DNS"))
    assert {p for p in ("HTTP", "FTP", "POP3") if P.STATE[p]} == {"FTP", "POP3"}           # TCP is struck first
    rows = {"A": ("FTP", "POP3"), "B": ("POP3", "IMAP"), "C": ("SMTP", "HTTP"), "D": ("HTTP", "FTP")}   # clauses (ii) and (v)
    assert [k for k, (ii, v) in rows.items() if not P.STATE[ii] and v == "FTP"] == ["D"]


@proves("ex-facts-dns", "cse-2007-cs-20", "cse-2015-1-cs-17")
def who_uses_udp_and_who_uses_several():
    """DNS alone uses UDP, and TCP too when an answer is longer than 512 bytes; only HTTP and FTP open several connections."""
    assert [p for p in ("HTTP", "Telnet", "DNS", "SMTP") if p in P.UDP] == ["DNS"]
    carrier = lambda size: "UDP" if size <= 512 else "TCP"
    assert (carrier(90), carrier(3000)) == ("UDP", "TCP")
    pairs = {"A": {"HTTP", "FTP"}, "B": {"HTTP", "Telnet"}, "C": {"FTP", "SMTP"}, "D": {"HTTP", "SMTP"}}
    assert [k for k, p in pairs.items() if not p & {"Telnet", "SMTP"}] == ["A"] and pairs["A"] <= P.SEVERAL


@proves("trick-many", "ex-share-three", "ex-share-slow")
def many_peers_come_near_f_over_u():
    """The peers' time rises towards F/u and never passes it, unless d or u_s is smaller than u."""
    for _ in range(200):
        f, us, u = r.randint(100, 900), r.randint(5, 90), r.randint(1, 20)
        t = [F(n * f, us + n * u) for n in (1, 10, 100, 10**6)]
        assert t == sorted(t) and t[-1] < F(f, u) and F(f, u) - t[-1] < F(f, u) / 1000 * max(1, us)
        assert max(F(f, us), F(f, u + 5), t[-1]) == t[-1] or us <= u
    assert round(float(P.T(3, False) - P.T(3, True)), 1) == 13.8
    assert P.near(P.give_out(20, 600, 100, 10, 12, True), 50)


@proves("ex-share-ping", "cse-2010-cs-16", "it-2008-it-20")
def ping_has_no_port():
    """ICMP stands directly in IP (protocol 1), so no port and no server program; the matching has one full solution."""
    port = {"chat": 6667, "web": 80, "mail": 25, "ping": None}
    assert [k for k, v in port.items() if v is None] == ["ping"]
    options = {"A": "adcb", "B": "bdca", "C": "acdb", "D": "bcda"}
    assert [k for k, s in options.items() if s[1] == "c" and s[2] == "d" and s[3] == "b"] == ["C"]
    assert sorted(k for k, s in options.items() if s[1] == "c" and s[2] == "d") == ["C", "D"]


@proves("trick-difference", "ex-login-count", "ex-login-wrap")
def two_readings_give_the_load():
    """The difference gives the load; after a run-over 2^32 must be added."""
    assert P.load(4_000_000, 9_000_000, 10, 10**7) == F(2, 5) and round(2**32 * 8 / 10**9, 1) == 34.4
    for _ in range(500):
        start, sent = r.randrange(2**32), r.randrange(1, 2**31)
        end = (start + sent) % 2**32
        assert end - start == sent if end > start else end + 2**32 - start == sent


@proves("ex-login-time")
def ntp_from_true_times():
    """Offset and RTT are found from four readings, whatever the clock error is, when the ways are equal."""
    for _ in range(300):
        err, way, think = r.randint(-500, 500), r.randint(1, 80), r.randint(0, 30)
        t2 = way + err
        assert P.ntp(0, t2, t2 + think, 2 * way + think) == (err, 2 * way)
    assert P.ntp(100, 158, 162, 120) == (50, 16)


# ---------------------------------------------------------------------- 02 DNS


@proves("trick-signpost", "ex-who-mixed", "ex-who-wait", "ex-who-root")
def what_the_root_sends_back():
    """Iterative: the root sends one message, a signpost. Recursive: it sends two, a question and the final address."""
    sent, waits = D.recursive(zones_of("www.example.com"))
    assert sent["."] == 2 and waits == ["resolver", ".", "com"] and sent["example.com"] == 1
    assert resolve(zones_of("mail.example.org"))[1] == 3


@proves("trick-count-parts", "ex-count-host", "ex-count-shared", "ex-count-time", "cse-2022-cs-25")
def pairs_are_parts():
    """The parts of the name are the pairs while each part is a zone; with a shared zone they are not."""
    assert D.n("www.gate.org.in") == 4 == len("www.gate.org.in".split("."))
    assert D.n("www.example.com") + 1 == 4 and len(Resolver(zones=D.shared).ask("mail.cs.example.edu")) == 3
    assert resolve([".", "com", "example.com"])[0] == 3


@proves("trick-longest-ending", "ex-cache-top", "ex-cache-ttl", "ex-cache-mean")
def the_longest_known_ending():
    """Only what is left of the known ending is asked, and an entry whose TTL is over counts as absent."""
    x = Resolver()
    x.ask("www.example.com")
    assert x.ask("www.sample.com") == ["com", "sample.com"]
    x = Resolver(a=60, ns=1000)
    assert [len(x.ask("www.example.com", t)) for t in (0, 50, 70)] == [3, 0, 1]
    assert 5 + F(2, 10) * 120 == 29


@proves("trick-right-side", "ex-rec-alias", "ex-rec-none", "ex-rec-count")
def an_address_comes_only_from_a():
    """MX and CNAME give names, so the address needs an A row as well; a right name with a wrong type gives nothing."""
    zone = {("shop.example", "MX"): "mx.shop.example", ("www.shop.example", "CNAME"): "web.shop.example", ("web.shop.example", "A"): "192.0.2.8", ("mx.shop.example", "A"): "192.0.2.9"}
    is_address = lambda v: v.replace(".", "").isdigit()
    assert all(is_address(v) == (t == "A") for (_, t), v in zone.items())

    def find(name, type):
        while (name, type) not in zone:
            if (name, "CNAME") not in zone:
                return None
            name = zone[name, "CNAME"]
        return zone[name, type]

    assert find("www.shop.example", "A") == "192.0.2.8" and find("web.shop.example", "AAAA") is None
    assert find(find("shop.example", "MX"), "A") == "192.0.2.9"


@proves("trick-no-forward", "ex-rev-back", "ex-rev-zone", "ex-rev-agree", "it-2005-cs-77")
def a_reverse_name_begins_with_the_first_number():
    """The zones of a reverse lookup grow from the first number, and none of them is a forward domain."""
    for _ in range(100):
        a = [str(r.randrange(256)) for _ in range(4)]
        walk = zones_of(D.turn(".".join(a)))
        assert walk[:4] == [".", "arpa", "in-addr.arpa", f"{a[0]}.in-addr.arpa"] and walk[4] == f"{a[1]}.{a[0]}.in-addr.arpa"
        assert all(z == "." or z.endswith("arpa") for z in walk)
    assert D.turn("203.0.113.7") == "7.113.0.203.in-addr.arpa"


# --------------------------------------------------------------------- 03 HTTP


@proves("trick-files", "ex-count-text", "ex-count-servers", "ex-count-parallel", "cse-2020-cs-25", "cse-2014-2-cs-28")
def files_are_requests():
    """Requests are different files; a file named twice is asked for once, and the servers bound the open connections from below."""
    assert H.count(H.on(5), False) == (6, 6) and H.count(H.on(3), False) == (4, 4)
    assert H.count(H.on(1) + H.on(1), False) == (2, 2)
    assert H.count(H.on(1), True) == (2, 1) and H.count(H.on(1), False) == (2, 2)
    assert H.count(H.on(2) + H.on(1, "S2"), True) == (4, 2)
    assert (fetch(6, False, 3)[1], H.at_once(fetch(6, False, 3)[3])) == (7, 3)


@proves("trick-two-plus", "ex-time-batch", "ex-time-both", "ex-time-send")
def two_for_the_page_and_the_rest():
    """2 + 2 for each batch or 1 for each object; with a sending time each file adds its own."""
    for n in range(1, 13):
        assert time(n, True) == 2 + n and time(n, True, 1, True) == 3
        for k in range(1, 6):
            assert time(n, False, k) == 2 + 2 * ceil(n / k)
            if n > 1 and k > 1:
                assert time(n, True, k) == 3 + ceil((n - 1) / k)
    s = F(8, 10)
    assert time(2, False, size=s) == 6 + 3 * s and time(2, True, size=s) == 4 + 3 * s


@proves("trick-compare")
def k_parallel_against_one_open():
    """k connections beat one open one exactly when 2 ceil(N/k) < N; nothing beats pipelining."""
    for n in range(1, 25):
        for k in range(1, 9):
            assert (time(n, False, k) < time(n, True)) == (2 * ceil(n / k) < n) and time(n, True, 1, True) <= time(n, False, k)
    assert time(10, False, 2) == time(10, True) and time(10, False, 3) - 2 == 8


@proves("trick-carries", "ex-true-codes", "ex-true-cookie", "it-2004-it-24")
def http_does_not_look_into_the_file():
    """The same exchange carries any bytes: the header changes only in length and kind, which describe the file."""
    answer = lambda body, kind: [f"HTTP/1.1 200 OK", f"Content-Type: {kind}", f"Content-Length: {len(body)}", ""]
    a, b = answer(b"<h1>x</h1>", "text/html"), answer(b"<h2>x</h2>", "text/html")
    assert a == b and answer(b"\x89PNG", "image/png") != a
    kinds = {200: "success", 301: "go on", 304: "go on", 404: "client", 500: "server"}
    assert all(kinds[c] == {2: "success", 3: "go on", 4: "client", 5: "server"}[c // 100] for c in kinds)
    basket = {"718": ["book"]}
    serve = lambda headers: basket.get(headers.get("Cookie"))            # everything it needs is in the request and the database
    assert serve({"Cookie": "718"}) == ["book"] and serve({}) is None


@proves("ex-true-order", "cse-2026-1-cs-9")
def pipelined_answers_keep_their_order():
    """Requests leave together, answers are sent in order; one connection has two fixed ends."""
    assert H.sent == [90, 90]
    log = [what for _, who, what in fetch(2, True, 1, True)[3] if who == "browser"]
    assert log == ["SYN", "GET HTML", "GET 1", "GET 2"] and fetch(2, True)[1] == 1 and H.count(H.on(1) + H.on(1, "S2"), True)[1] == 2


@proves("trick-miss-share", "ex-cache-fresh", "ex-cache-edit", "ex-cache-link")
def every_request_pays_the_hit_time():
    """T_hit + (1-h)(T_miss - T_hit) is the mean when T_miss is the whole time; otherwise nothing is subtracted."""
    for _ in range(300):
        n = r.randint(1, 40)
        hits, hit, extra = r.randint(0, n), r.randint(1, 50), r.randint(1, 500)
        mean, h = F(hits * hit + (n - hits) * (hit + extra), n), F(hits, n)
        assert mean == hit + (1 - h) * extra == h * hit + (1 - h) * (hit + extra)
    assert [x for x, _ in H.cache([0, 15, 25], 20)] == ["miss", "hit", "304"] and H.cache([0, 12, 30], 20, [5])[1] == ("hit", 0)
    assert (1 - F(4, 10)) * H.load == F(48, 100)


# ----------------------------------------------------------- 04 email and FTP


@proves("trick-push-pull", "ex-legs-web", "ex-legs-smtp", "ex-legs-pop", "cse-2019-cs-16", "cse-2011-cs-4")
def who_has_the_mail_pushes():
    """The side that has the mail uses SMTP, the side that wants it POP3 or IMAP; a browser makes it HTTP."""
    assert M.legs("web", "web") == ["HTTP", "SMTP", "HTTP"]
    push, pull = {"SMTP"}, {"POP3", "IMAP"}
    pairs = {"A": ("IMAP", "POP3"), "B": ("SMTP", "POP3"), "C": ("SMTP", "MIME"), "D": ("IMAP", "SMTP")}
    assert [k for k, (a, b) in pairs.items() if a in push and b in pull] == ["B"]
    three = {"A": ("HTTP", "SMTP", "POP3"), "B": ("SMTP", "FTP", "HTTP"), "C": ("SMTP", "POP3", "HTTP"), "D": ("POP3", "SMTP", "IMAP")}
    left = [k for k, v in three.items() if v[2] == "HTTP"]
    assert left == ["B", "C"] and [k for k in left if three[k][1] in pull] == ["C"]
    assert [M.talk.count(c) for c in ("MAIL", "RCPT", "DATA")] == [1, 3, 1] and M.pop(3, M.run) == 3 and M.pop(3, M.run + ["QUIT"]) == 1


@proves("it-2007-cs-70")
def six_bits_at_a_time():
    """The four bytes, cut by hand, give the letters a real encoder gives; only fpq is a part of them."""
    import base64
    bits = "10100011001101111110100110101011"
    letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
    mine = "".join(letters[int(bits[i:i + 6].ljust(6, "0"), 2)] for i in range(0, 32, 6))
    assert mine + "==" == base64.b64encode(int(bits, 2).to_bytes(4, "big")).decode()
    assert [x for x in ("zdp", "fpq", "qwA", "oze") if x in mine] == ["fpq"] and letters.index("a") == 26


@proves("trick-third", "ex-size-exact", "ex-size-pad", "ex-size-time")
def round_up_and_add_a_third():
    """The next multiple of 3, and a third more; with line breaks after 76 letters it is more than that."""
    import base64
    for n in range(1, 500):
        up = n + -n % 3
        assert base64_chars(n) == up + up // 3
    long = base64.encodebytes(bytes(300))                                  # breaks a line after 76 letters
    assert len(long) > base64_chars(300) and base64.b64encode(b"GATE").endswith(b"==")
    assert F(base64_chars(6 * 10**6) * 8, 8 * 10**6) - 6 == 2


@proves("trick-one-plus", "ex-ftp-session", "ex-ftp-port", "ex-ftp-wall")
def one_connection_and_one_for_each_transfer():
    """Run a session: connections opened are 1 + transfers, but never more than 2 are open at one moment."""
    for _ in range(100):
        todo = [r.choice(("LIST", "RETR", "STOR")) for _ in range(r.randint(1, 9))]
        now, most, opened = 1, 1, 1
        for _ in todo:
            now, opened = now + 1, opened + 1
            most, now = max(most, now), now - 1
        assert opened == ftp_connections(todo) == 1 + len(todo) and most == 2
    assert port_command("192.168.1.10", 5001).endswith("19,137") and not M.passes("server", True) and M.passes("client", True)


# ---------------------------------------------------- 05 session, presentation


@proves("trick-mod", "ex-resume-cost", "ex-resume-turn", "ex-resume-best")
def the_remainder_is_sent_again():
    """Sent again: b mod k; one more distance when the last checkpoint is not confirmed yet. A token makes writers take turns."""
    for b in range(1, 60):
        for k in range(1, 12):
            assert S.transfer(60, [b], k) - 60 == b % k
            if b >= k:                                                  # the last checkpoint is lost, the one before counts
                assert b - (b // k - 1) * k == b % k + k
    assert S.worst(5) == S.worst(10) == 114 and S.worst(7) == 113
    owner, written = "Asha", []
    for who, does in (("Asha", "write"), ("Ben", "write"), ("Asha", "pass"), ("Ben", "write")):
        if who == owner:
            if does == "pass":
                owner = "Ben"
            else:
                written.append(who)
    assert written == ["Asha", "Ben"]


@proves("trick-free", "ex-form-order", "ex-form-rupee", "ex-form-mixed")
def free_places_of_utf8():
    """The largest character of n bytes fills (7 - n) + 6(n - 1) bits; one byte has 7, not 6."""
    top = {n: max(c for c in range(0x110000) if not 0xD800 <= c <= 0xDFFF and len(chr(c).encode()) == n) for n in (1, 2, 3)}
    assert [top[n].bit_length() for n in (1, 2, 3)] == [7, 11, 16] == [7, 5 + 6, 4 + 6 + 6]
    assert S.turned(258) == 33619968 and struct.pack("<I", 258) == bytes([2, 1, 0, 0]) and len("₹".encode()) == 3


@proves("trick-worth", "ex-pack-short", "ex-pack-again", "ex-pack-worth")
def packing_pays_above_a_speed():
    """Worth it exactly when C > R/(1-r); when both run at once, C > R is enough. Packing what is packed gains nothing."""
    import zlib
    for _ in range(300):
        c, link, left = r.randint(1, 200), r.randint(1, 200), F(r.randint(1, 9), 10)
        assert (S.packed(1, c, left, link) < F(1, link)) == (c > link / (1 - left))
        if c > link:
            assert max(F(1, c), left / link) < F(1, link)
    text = b"network " * 500
    once = zlib.compress(text)
    assert len(once) < len(text) / 10 and len(zlib.compress(r.randbytes(4000))) >= 4000 and len(S.runs("NETWORK")) == 14


@proves("trick-form-talk", "ex-homes-tls", "ex-homes-range", "ex-homes-true")
def form_or_talk():
    """Encryption, codes, compression change the bytes and can be undone; tokens and checkpoints leave the bytes alone."""
    jobs = {"encrypt": (lambda b: bytes(x ^ 90 for x in b), 6), "recode": (lambda b: b.decode().encode("cp500"), 6), "checkpoint": (lambda b: b, 5), "token": (lambda b: b, 5)}
    assert all((change(b"data") != b"data") == (layer == 6) for change, layer in jobs.values())
    whole = bytes(range(100))
    assert whole[:40] + whole[40:] == whole and 10_000_000 - 4_000_000 == 6_000_000
    assert struct.pack("!H", 5001) == struct.pack(">H", 5001)               # "network order" is big endian on every machine


finish("11-application-layer")
