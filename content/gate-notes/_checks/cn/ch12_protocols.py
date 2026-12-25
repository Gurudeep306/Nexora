"""Chapter 12, application protocols: every number of the lesson, its folded examples, tricks and practice."""
from fractions import Fraction as F

from _libapp import Practice

# Commands from the RFCs, and what a server says first when a client connects
COMMANDS = {
    "HTTP": {"GET", "HEAD", "POST", "PUT", "DELETE"}, "SMTP": {"HELO", "EHLO", "MAIL", "RCPT", "DATA", "RSET", "NOOP", "QUIT"},
    "POP3": {"USER", "PASS", "STAT", "LIST", "RETR", "DELE", "NOOP", "RSET", "QUIT"},
    "FTP": {"USER", "PASS", "PORT", "PASV", "RETR", "STOR", "LIST", "DELE", "NOOP", "QUIT", "PROMPT"},
}
who = lambda c: {p for p, cs in COMMANDS.items() if c in cs}
assert [who(c) for c in ("POST", "DATA", "PASV", "HEAD", "RCPT", "PORT", "HELO")] == [{"HTTP"}, {"SMTP"}, {"FTP"}, {"HTTP"}, {"SMTP"}, {"FTP"}, {"SMTP"}]
assert all({"FTP", "POP3"} <= who(c) for c in ("USER", "PASS", "RETR", "DELE", "QUIT"))
FIRST = {"HTTP": None, "SMTP": "220", "FTP": "220", "POP3": "+OK"}
assert [p for p, says in FIRST.items() if says == "+OK"] == ["POP3"]

STATE = {"HTTP": False, "DNS": False, "FTP": True, "SMTP": True, "POP3": True, "IMAP": True, "Telnet": True}
UDP = {"DNS"}
SEVERAL = {"HTTP", "FTP"}


def give_out(n, file, server, up, down, peers):
    """Flow by flow: in time T everybody must have received `file`; the least T for which no sender or receiver is overloaded."""
    def enough(t):
        if file > down * t or file > server * t:
            return False
        return n * file <= (server + n * up if peers else server) * t
    lo, hi = F(0), F(n * file, server) + F(file, down)
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (lo, mid) if enough(mid) else (mid, hi)
    return hi


near = lambda x, y: abs(x - y) < F(1, 10**6)
for n in (1, 2, 3, 10, 20, 50):
    for file, us, u, d in ((600, 30, 3, 60), (600, 100, 10, 12), (500, 2, 5, 9)):
        assert near(give_out(n, file, us, u, d, False), max(F(n * file, us), F(file, d)))
        assert near(give_out(n, file, us, u, d, True), max(F(file, us), F(file, d), F(n * file, us + n * u)))
T = lambda n, peers: give_out(n, 600, 30, 3, 60, peers)
assert near(T(10, False), 200) and near(T(10, True), 100)
assert near(T(3, False), 60) and round(float(T(3, True)), 1) == 46.2 and round(float(T(3, False) - T(3, True)), 1) == 13.8
assert near(give_out(20, 600, 100, 10, 12, True), 50) and F(12000, 300) == 40
assert all(F(n * 600, 30 + 3 * n) < 200 for n in range(1, 5000)) and F(5000 * 600, 30 + 15000) > 199
assert give_out(5000, 600, 30, 3, 2, True) > 200 and give_out(5000, 600, 2, 3, 60, True) > 200       # where the trick fails

# Counters
load = lambda a, b, t, rate: F(8 * (b - a), t * rate)
assert load(4_000_000, 9_000_000, 10, 10**7) == F(4, 10)
assert round(2**32 * 8 / 10**9, 1) == 34.4
before, after = 2**32 - 1000, (2**32 - 1000 + 5000) % 2**32
assert after < before and after + 2**32 - before == 5000


def ntp(t1, t2, t3, t4):
    return F(t2 - t1 + t3 - t4, 2), (t4 - t1) - (t3 - t2)


assert ntp(100, 158, 162, 120) == (50, 16)
for there in range(1, 12):
    for back in range(1, 12):
        t2 = 100 + there + 50
        offset, rtt = ntp(100, t2, t2 + 4, 100 + there + 4 + back)
        assert rtt == there + back and offset - 50 == F(there - back, 2)                            # wrong by half the difference

p = Practice("12-application-layer", "01")
lines = {"I": who("RCPT"), "II": {"POP3"}, "III": who("PASV"), "IV": who("HEAD")}
opts = {"A": ("SMTP", "POP3", "FTP", "HTTP"), "B": ("SMTP", "FTP", "POP3", "HTTP"), "C": ("POP3", "SMTP", "FTP", "HTTP"), "D": ("HTTP", "POP3", "FTP", "SMTP")}
p.is_("01-q01", {k: all(x in y for x, y in zip(v, lines.values())) for k, v in opts.items()})
good = lambda x: x not in UDP and STATE[x] and x in SEVERAL
p.is_("01-q02", {k: good(x) for k, x in {"A": "HTTP", "B": "FTP", "C": "DNS", "D": "SMTP"}.items()})
p.is_("01-q03", {k: STATE[x] for k, x in {"A": "IMAP", "B": "HTTP", "C": "FTP", "D": "DNS"}.items()})
p.is_("01-q04", round(give_out(32, 1200, 40, 5, 20, False) / give_out(32, 1200, 40, 5, 20, True)))
p.is_("01-q05", int(ntp(100, 230, 240, 150)[0] + ntp(100, 230, 240, 150)[1]))
p.done()
