"""Chapter 11, email and FTP: every number of the lesson, its folded examples, tricks and practice."""
import base64
from fractions import Fraction as F

from _libapp import Practice, base64_chars, ftp_connections, port_command


def legs(writer, reader):
    """Who opens each connection, whether it holds the mail, and the protocol that follows from this."""
    hops = [("writer", True, writer), ("server A", True, "program"), ("reader", False, reader)]
    return ["HTTP" if by == "web" else "SMTP" if has else by for _, has, by in hops]


assert legs("program", "POP3") == ["SMTP", "SMTP", "POP3"] and legs("web", "web") == ["HTTP", "SMTP", "HTTP"]
assert all(legs(w, r)[1] == "SMTP" for w in ("program", "web") for r in ("POP3", "IMAP", "web"))


def smtp(readers):
    """The commands of one mail with one text for many readers on one server."""
    return ["HELO", "MAIL"] + ["RCPT"] * readers + ["DATA", "QUIT"]


talk = smtp(3)
assert [talk.count(c) for c in ("MAIL", "RCPT", "DATA")] == [1, 3, 1]


def pop(mails, commands):
    """Mails left on the server (RFC 1939: DELE marks, the UPDATE state after QUIT removes)."""
    box, marks = set(range(1, mails + 1)), set()
    for c in commands:
        verb, *n = c.split()
        if verb == "DELE":
            marks.add(int(n[0]))
        elif verb == "RSET":
            marks.clear()
        elif verb == "QUIT":
            box -= marks
    return len(box)


run = ["RETR 1", "DELE 1", "RETR 2", "DELE 2"]
assert pop(3, run) == 3 and pop(3, run + ["QUIT"]) == 1

# Base64, by really encoding
for n in range(1, 400):
    assert base64_chars(n) == 4 * -(-n // 3) == F(4, 3) * (n + -n % 3)
assert base64_chars(3000) == 4000 and base64_chars(100) == 136 == 102 + 34
assert base64.b64encode(b"Nexora").decode() == "TmV4b3Jh" and base64.b64encode(b"GATE").decode() == "R0FURQ=="
assert [n for n in range(1, 20) if (c := base64.b64encode(bytes(n)).decode()) and len(c) == 8 and c.endswith("==")] == [4]
assert (F(base64_chars(6 * 10**6) * 8, 8 * 10**6), F(6 * 10**6 * 8, 8 * 10**6)) == (8, 6)

# FTP
assert ftp_connections(["RETR"] * 5) == 6 and ftp_connections(["LIST", "RETR", "RETR"]) == 4
assert ftp_connections(["LIST", "RETR", "RETR", "STOR"]) == 5
assert port_command("192.168.1.10", 5001) == "PORT 192,168,1,10,19,137"
assert max(1 + (i > 0) for i in range(6)) == 2                      # control, and one data connection at a time


def passes(opened_by, wall):
    """A wall in front of the client lets out what the client opens, and nothing in."""
    return not wall or opened_by == "client"


active, passive = ("client", "server"), ("client", "client")       # who opens control, who opens data
assert [passes(x, True) for x in active] == [True, False] and all(passes(x, True) for x in passive)

p = Practice("11-application-layer", "04")
p.is_("04-q01", {"A": False, "B": legs("web", "IMAP")[1] == "SMTP", "C": True, "D": False})
p.is_("04-q02", pop(6, ["RETR 1", "RETR 2", "DELE 1", "DELE 2", "QUIT"]) + pop(4, ["RETR 1", "DELE 1", "DELE 2"]))
p.is_("04-q03", base64_chars(1000))
p.is_("04-q04", ftp_connections(["LIST", "LIST", "RETR", "RETR", "RETR", "STOR"]))
p.is_("04-q05", next(x for x in range(65536) if port_command("10.0.0.7", x).endswith(",4,210")))
p.is_("04-q06", {"A": active[1] == "server", "B": passive[1] == "server", "C": active[0] == passive[0] == "client", "D": passes(active[1], True)})
p.done()
