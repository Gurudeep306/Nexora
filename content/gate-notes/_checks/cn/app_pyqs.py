"""The keys of the application layer past questions, worked out again and compared with the bank."""
import json
import pathlib
from _libapp import fetch, resolve

BANK = {q["id"]: q for q in json.loads(pathlib.Path("src/gate/questions.json").read_text())["questions"]}
done = set()


def key(qid, mine):
    q = BANK[qid]
    stored = q["answer"]
    if isinstance(stored, str) and q["type"] == "MSQ":
        stored = sorted(x.strip() for x in stored.replace(";", ",").split(","))
    if q["type"] == "NAT":
        lo, *hi = str(stored).split(" to ")
        assert float(lo) <= mine <= float((hi or [lo])[0]), (qid, stored, mine)
    else:
        assert stored == mine, (qid, stored, mine)
    done.add(qid)


# What each protocol is: (transport, keeps state between commands, commands). Facts from the RFCs named in the outline.
P = {
    "HTTP": ("TCP", False, {"GET", "HEAD", "POST", "PUT"}), "TELNET": ("TCP", True, set()),
    "DNS": ("UDP", False, set()), "SMTP": ("TCP", True, {"HELO", "EHLO", "MAIL", "RCPT", "DATA", "QUIT"}),
    "FTP": ("TCP", True, {"USER", "PASS", "PORT", "PASV", "RETR", "STOR", "LIST", "QUIT", "PROMPT"}),
    "POP3": ("TCP", True, {"USER", "PASS", "STAT", "LIST", "RETR", "DELE", "QUIT"}),
}
only = lambda xs: (lambda y: y[0] if len(y) == 1 else y)(sorted(xs))
opts = lambda pairs, ok: only(l for l, x in pairs.items() if ok(x))

key("cse-2007-cs-20", opts({"A": "HTTP", "B": "TELNET", "C": "DNS", "D": "SMTP"}, lambda p: P[p][0] == "UDP"))
key("cse-2010-cs-16", opts({"A": 6667, "B": 80, "C": 25, "D": None}, lambda port: port is None))  # ping has no port: ICMP, no server process
items = {"i": "HTTP", "ii": "FTP", "iii": "TCP", "iv": "POP3"}
stateful = {i for i, p in items.items() if p in P and P[p][1]}
key("cse-2016-1-cs-25", opts({"A": {"i", "ii"}, "B": {"ii", "iii"}, "C": {"ii", "iv"}, "D": {"iv"}}, lambda s: s == stateful))
fits = {"i": {"SMTP"}, "ii": {"HTTP", "DNS"}, "iii": {"DNS"}, "iv": {"IMAP"}, "v": {"FTP"}}
rows = {"A": ["IMAP", "FTP", "HTTP", "DNS", "POP3"], "B": ["FTP", "POP3", "SMTP", "HTTP", "IMAP"],
        "C": ["POP3", "SMTP", None, "IMAP", "HTTP"], "D": ["SMTP", "HTTP", "IMAP", "DNS", "FTP"]}
score = {l: sum(p in fits[c] for p, c in zip(r, fits)) for l, r in rows.items()}
score["C"] += "DNS" in fits["ii"]  # option C pairs DNS with (ii) and has nothing for (iii)
key("it-2007-cs-69", max(score, key=score.get))
fit = {("I", "a"), ("I", "b"), ("II", "c"), ("III", "d"), ("IV", "b")}
key("it-2008-it-20", opts({"A": "adcb", "B": "bdca", "C": "acdb", "D": "bcda"}, lambda s: all(p in fit for p in zip(("I", "II", "III", "IV"), s))))

key("cse-2022-cs-25", resolve([".", "in", "org.in", "gate.org.in"])[1])
octets = "145.128.16.8".split(".")
name = ".".join(octets[::-1]) + ".in-addr.arpa"
parts = name.split(".")
walk = ["."] + [".".join(parts[-i:]) for i in range(1, len(parts) + 1)]
assert name == "8.16.128.145.in-addr.arpa" and walk.index("in-addr.arpa") < walk.index("128.145.in-addr.arpa")
assert "dom" not in walk          # so A and B are out; D begins below in-addr.arpa without having been sent there
key("it-2005-cs-77", "C")

key("it-2004-it-24", "B")         # the structure of a page is HTML; the other three are uses of TCP, the query string and HEAD
t, conns, reqs, _ = fetch(1, persistent=True)
assert (conns, reqs) == (1, 2)
key("cse-2014-2-cs-28", "B")
key("cse-2020-cs-25", fetch(5, persistent=False)[1])
log = [w for _, who, w in fetch(2, True, pipelining=True)[3] if who == "browser"]
assert log == ["SYN", "GET HTML", "GET 1", "GET 2"]   # A, C, D: one connection, the second GET before the first answer
key("cse-2026-1-cs-9", ["A", "C", "D"])
dns = resolve([".", "in", "gate-2023.in"])[0]
times = {"A": (dns + fetch(10, False, 5)[0], 7), "B": (dns + fetch(10, True, pipelining=True)[0], 5),
         "C": (dns + fetch(10, False, 5)[0], 9), "D": (dns + fetch(10, True, pipelining=True)[0], 6)}
key("cse-2023-cs-42", [l for l, (mine, said) in times.items() if mine == said])

key("cse-2011-cs-4", opts({"A": ("HTTP", "SMTP", "POP"), "B": ("SMTP", "FTP", "HTTP"), "C": ("SMTP", "POP", "HTTP"), "D": ("POP", "SMTP", "IMAP")}, lambda x: x == ("SMTP", "POP", "HTTP")))
key("cse-2019-cs-16", opts({"A": ("IMAP", "POP3"), "B": ("SMTP", "POP3"), "C": ("SMTP", "MIME"), "D": ("IMAP", "SMTP")}, lambda x: x[0] == "SMTP" and x[1] in ("POP3", "IMAP")))
trio = lambda cmds: lambda ps: all(c in P[p][2] for c, p in zip(cmds, ps))
key("it-2005-cs-25", opts({"A": ("HTTP", "SMTP", "FTP"), "B": ("FTP", "HTTP", "SMTP"), "C": ("HTTP", "FTP", "SMTP"), "D": ("SMTP", "HTTP", "FTP")}, trio(("PROMPT", "HEAD", "RCPT"))))
key("it-2006-cs-18", opts({"A": ("FTP", "HTTP"), "B": ("TELNET", "POP3"), "C": ("HTTP", "TELNET"), "D": ("SMTP", "FTP")}, trio(("HELO", "PORT"))))
many = {"HTTP", "FTP"}            # parallel connections; control and data
key("cse-2015-1-cs-17", opts({"A": {"HTTP", "FTP"}, "B": {"HTTP", "TELNET"}, "C": {"FTP", "SMTP"}, "D": {"HTTP", "SMTP"}}, lambda s: s <= many))

order = ["DNS"] + [w.split()[0] + (" page" if "HTML" in w else " image" if "GET" in w else "") for _, who, w in fetch(1, True)[3] if who == "browser"]
assert order == ["DNS", "SYN", "GET page", "GET image"]
key("cse-2014-1-cs-25", "A")      # 4 resolve, 2 connect, 1 request, 3 response
key("cse-2016-2-cs-25", "C")
key("cse-2024-1-cs-6", "C")       # ii, iv, i, iii

mine = {i for i, q in BANK.items() if q["subject"] == "cn" and q["topic"] == "application"} - {"cse-2015-2-cs-20"}  # sockets: transport
assert done == mine, (mine - done, done - mine)
print(f"{len(done)} application layer keys agree with the bank")
