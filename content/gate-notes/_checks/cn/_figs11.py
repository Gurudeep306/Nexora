"""The figure files of chapter 11, written to cn/machines/cn-11-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cn/_figs11.py --write
"""
import json
import os
import sys

from _story import P, S, tell
from cnlib import ROOT

FIGS = {}


def fig(name, view, title, hint=None, rest=None, **data):
    FIGS[f"cn-11-{name}"] = {"kind": "network", "view": f"apps/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}


r = lambda name, type, value: {"name": name, "type": type, "value": value}
at = lambda t, name: {"at": t, "name": name}

# DNS
fig("dns-walk", "walk", "One name, two ways to ask", "Switch the mode and watch who sends the questions.", names=["www.example.com"], modes=["iterative", "recursive"])
fig("ex-who-mixed", "walk", "One question from the host, many from the resolver", names=["mail.example.org"])
fig("ex-who-wait", "walk", "Everybody waits for the next one", names=["www.example.com"], modes=["recursive"])
fig("dns-count", "walk", "One pair for each zone", "Type a name. Every part before the host is taken as a zone of its own.", names=["www.example.com", "www.cse.example.edu"], known=[0, 1, 2, 3])
fig("ex-count-host", "walk", "Four pairs in all", names=["www.example.com"])
fig("ex-count-shared", "walk", "Four parts, three zones", names=["mail.cs.example.edu"], zones={"mail.cs.example.edu": [".", "edu", "example.edu"]})
fig("dns-remember", "remember", "What the resolver remembers", "A longer TTL saves questions, but a changed address is noticed later.",
    visits=[at(0, "www.example.com"), at(20, "mail.example.com"), at(40, "www.example.com"), at(90, "www.example.com"), at(95, "www.example.org")], ttl={"ns": 1000, "a": 60}, ttls=[60, 300])
fig("ex-cache-top", "remember", "Two domains under com", visits=[at(0, "www.example.com"), at(5, "www.sample.com")], ttl={"ns": 1000, "a": 60})
fig("ex-cache-ttl", "remember", "Asked at 0, 50 and 70 seconds", visits=[at(0, "www.example.com"), at(50, "www.example.com"), at(70, "www.example.com")], ttl={"ns": 1000, "a": 60})
ZONE = [r("example.com", "NS", "ns1.example.com"), r("example.com", "MX", "mail.example.com"), r("mail.example.com", "A", "198.51.100.25"), r("www.example.com", "CNAME", "web.example.com"), r("web.example.com", "A", "198.51.100.80")]
SHOP = [r("www.shop.example", "CNAME", "web.shop.example"), r("web.shop.example", "A", "192.0.2.8"), r("shop.example", "MX", "mx.shop.example")]
fig("dns-records", "records", "A zone file answers", "Name and type must both fit.", zone=ZONE, asks=[["example.com", "MX"], ["mail.example.com", "A"], ["www.example.com", "A"], ["example.com", "NS"]])
fig("ex-rec-alias", "records", "From the alias to the address", zone=SHOP, asks=[["www.shop.example", "A"]])
fig("ex-rec-none", "records", "Right name, wrong type", zone=SHOP, asks=[["web.shop.example", "AAAA"]])
fig("dns-reverse", "reverse", "An address becomes a name", "The part that says most must stand last.", tries=["198.51.100.80", "192.0.2.44"])
fig("ex-rev-back", "reverse", "203.0.113.7 and its name", tries=["203.0.113.7"])
fig("ex-rev-zone", "reverse", "Two numbers fixed, two free", tries=["172.20.4.9"])

# HTTP
o = lambda name, server="S1": {"name": name, "server": server}
page = lambda name, *objects: {"name": name, "objects": list(objects)}
fig("http-count", "count", "One request for each file", "Switch the connections to persistent and count again.", page="S1",
    pages=[page("One server", o("a.png"), o("b.png"), o("c.js")), page("Two servers", o("a.png"), o("ad.js", "S2"), o("b.png"))])
fig("ex-count-text", "count", "A text and three pictures", page="S1", pages=[page("Page", o("1.png"), o("2.png"), o("3.png"))])
fig("ex-count-servers", "count", "Two pictures and an advertisement", page="S1", pages=[page("Page", o("a.png"), o("ad.js", "S2"), o("b.png"))])
fig("http-time", "time", "The time of a page, block by block", "Dot: a connection is opened. P: the page. A number: an object.", objects=4, connections=2, fixed=["dns"])
fig("ex-count-parallel", "time", "Six objects, three at a time", objects=6, connections=3, modes=["close"], fixed=["objects", "connections", "dns"])
fig("ex-time-batch", "time", "Five objects, two at a time", objects=5, connections=2, modes=["close"], fixed=["objects", "connections", "dns"])
fig("ex-time-both", "time", "Three open connections", objects=5, connections=3, modes=["open"], fixed=["objects", "connections", "dns"])
GET = ["GET /a.html HTTP/1.1", "The request line", "What to do (GET: bring it), which file, and which version of HTTP."]
HOST = ["Host: www.example.com", "Which site", "One machine may serve many sites, so the name goes along. HTTP/1.1 demands this line."]
EMPTY = ["", "An empty line", "Here the header ends. A GET has nothing after it."]
OK = ["HTTP/1.1 200 OK", "The status line", "200: the file is there and follows below."]
TYPE = ["Content-Type: text/html", "What kind of file", "HTTP names the kind so that the browser can choose what to do. What the page looks like stands in the file itself."]
END = ["", "An empty line", "Here the header ends and the file begins."]
fig("http-read", "read", "A request and its answer, line by line", talks=[
    {"name": "The request", "from": "The browser", "lines": [GET, HOST, ["Connection: keep-alive", "What to do afterwards", "Leave the connection open. In HTTP/1.1 this is the normal case; close would end it after the answer."], EMPTY]},
    {"name": "The answer", "from": "The server", "lines": [OK, TYPE, ["Content-Length: 512", "How long the file is", "On an open connection nothing else shows where this file ends and the next answer begins."], END, ["<html> … </html>", "The file", "512 bytes that HTTP only carries. If they name pictures, the browser now sends a GET for each."]]}])
code = lambda n, text, title, why, *more: {"name": n, "from": "The server", "lines": [[text, title, why], *more, ["", "An empty line", "The header ends."]]}
fig("ex-true-codes", "read", "Four answers", talks=[
    code("200", "HTTP/1.1 200 OK", "Success", "The first digit is 2: it worked. The file follows."),
    code("301", "HTTP/1.1 301 Moved", "Look elsewhere", "The first digit is 3: the browser has something more to do.", ["Location: /new.html", "The new place", "The browser sends a second GET, for this address. That costs one more RTT."]),
    code("304", "HTTP/1.1 304 Not Modified", "Your copy is right", "The answer to a conditional GET. No file follows."),
    code("404", "HTTP/1.1 404 Not Found", "No such file", "The first digit is 4: the request was wrong. A 5 would mean that the server failed.")])
fig("ex-true-cookie", "read", "A number goes there and back", talks=[
    {"name": "First answer", "from": "The server", "lines": [OK, ["Set-Cookie: id=718", "A number for this visitor", "The server has just made it up and written it in its own database."], END]},
    {"name": "Next request", "from": "The browser", "lines": [["GET /basket HTTP/1.1", "A new request", "HTTP connects it with nothing before it."], HOST, ["Cookie: id=718", "The number comes back", "The browser adds it by itself. The server looks up 718 and finds the basket."], EMPTY]}])
w = lambda t, file: {"at": t, "file": file}
fig("http-cache", "cache", "Hit, miss, or “has it changed?”", "Make the time longer: fewer questions, but older copies.", wants=[w(0, "logo"), w(5, "logo"), w(30, "logo"), w(32, "news"), w(70, "news")], edits=[w(50, "news")], fresh=10)
fig("http-mean", "mean", "Ten requests and their mean", "Change the number of hits.", hits=6, hit=10, miss=210)
fig("ex-cache-fresh", "cache", "One file, three times", wants=[w(0, "logo"), w(15, "logo"), w(25, "logo")], fresh=20)
fig("ex-cache-edit", "cache", "Edited in between", wants=[w(0, "news"), w(12, "news"), w(30, "news")], edits=[w(5, "news")], fresh=20)

# Email and FTP
fig("mail-legs", "mail", "One mail, three legs", "Change how the two of them read and write. One leg never changes.")
fig("ex-legs-web", "mail", "Browser at both ends", writers=["web"], readers=["web"])
fig("ex-legs-pop", "pop", "Fetched, marked, and then?", "Pull the cable and look at the server again.", mails=["1", "2", "3"], commands=["RETR 1", "DELE 1", "RETR 2", "DELE 2"])
say = lambda who, says, title, why, to=None, **more: {"from": who, "to": to or ("server" if who == "client" else "client"), "says": says, "title": title, "why": why, **more}
fig("ex-legs-smtp", "talk", "An SMTP talk", talks=[{"name": "SMTP", "actors": [["client", "laptop"], ["server", "server"]], "begin": ["Port 25", "A TCP connection is open. The side that has the mail is the client, even when it is a server itself."], "lines": [
    say("client", "HELO a.example", "Say who you are", "A greeting with the name of the sending machine. EHLO is the newer form."),
    say("client", "MAIL FROM", "From whom", "The address that hears about it when the mail cannot be delivered."),
    say("client", "RCPT TO", "To whom", "One line for each reader. The server can refuse a reader before a single line of the mail is sent."),
    say("client", "DATA", "Now the mail", "Its head with From, To and Subject, an empty line, and the text. A line with only a dot ends it."),
    say("server", "250 OK", "Taken over", "From now on this server is responsible for the mail. The client may forget it."),
    say("client", "QUIT", "Goodbye", "Several mails can go over one connection before this.", result="MAIL, RCPT, DATA")]}])
fig("mime-base64", "base64", "Three bytes become four letters", "Type 1 to 6 characters and watch the last group.", tries=["Cat", "Hi", "Mail"])
fig("ex-size-pad", "base64", "Four bytes, one alone", tries=["GATE"])
fig("ex-size-exact", "base64", "Six bytes, no filling", tries=["Nexora"])
fig("ftp-two", "ftp", "A talk and a file, apart", "Change who opens the data connection. Then add a firewall.")
fig("ftp-count", "session", "Every transfer has its own", "Change the number of transfers.", transfers=["LIST", "RETR a.txt"], most=5)
fig("ex-ftp-session", "session", "A list, two files, one upload", transfers=["LIST", "RETR a.txt", "RETR b.txt", "STOR c.txt"])
fig("ex-ftp-port", "port", "Which port is 19,137?", tries=["192,168,1,10,19,137"])
fig("ex-ftp-wall", "ftp", "Behind a home router", "Switch to passive mode.", walls=[True])

# Application protocols
fig("app-words", "guess", "Name the protocol", "Name each one before you go on.", sets=[
    {"name": "Easy", "words": ["GET /a.html", "HELO", "PORT …", "404 Not Found", "+OK", "RCPT TO"]},
    {"name": "From exams", "words": ["PROMPT", "HEAD", "RCPT TO", "HELO", "PORT …"]},
    {"name": "Tricky", "words": ["RETR 2", "RETR a.txt", "250 OK", "DELE 2", "POST"]}])
fig("ex-words-web", "guess", "Two methods and a code", sets=[{"name": "Web", "words": ["GET /a.html", "HEAD", "404 Not Found"]}])
fig("ex-words-same", "guess", "One word, two protocols", sets=[{"name": "Same", "words": ["RETR", "RETR 2", "RETR a.txt"]}])
fig("app-facts", "facts", "One question to seven protocols", "Change the question.")
fig("ex-facts-forget", "facts", "Who remembers?", names=["FTP", "POP3", "HTTP"], asks=["state"])
both = lambda name, first, second: {"name": name, "actors": [["client", "laptop"], ["server", "server"]], "begin": ["The server is switched off and on between two requests", "Can the client simply go on?"], "lines": first + second}
fig("ex-facts-restart", "talk", "The server restarts", talks=[
    both("POP3", [say("client", "USER, PASS", "Log in", "The server writes down who this is."), say("client", "DELE 1", "One mark", "The server writes this down too.")],
         [say("client", "RETR 2", "After the restart", "Its notebook is empty. It does not know who is asking.", result="not logged in", blocked=True)]),
    both("HTTP", [say("client", "GET /a.html", "First request", "Method, file and site: all that is needed."), say("server", "200 OK", "Answered and forgotten", "The server keeps nothing.")],
         [say("client", "GET /b.png", "After the restart", "This request is complete in itself, so a new server can answer it as well as the old one.", result="nothing lost")])])
fig("app-share", "share", "One file for many", "Raise N, first alone, then with peers.", file=600, server=30, up=3, down=60, n=10)
fig("ex-share-ping", "talk", "Ping has no server program", talks=[{"name": "Ping", "actors": [["laptop", "laptop"], ["server", "server"]], "begin": ["Is anybody there?", "Ping has no port and no program on the other side to talk to."], "lines": [
    say("laptop", "Echo request", "An ICMP message", "It sits directly in an IP packet, without TCP or UDP.", to="server"),
    say("server", "Echo reply", "The system answers", "The operating system itself replies, even if no server program runs at all.", to="laptop", result="no client and server")]}])
fig("ex-share-three", "share", "Three receivers", file=600, server=30, up=3, down=60, n=3, most=12)
fig("ex-share-slow", "share", "When the receivers are slow", file=600, server=100, up=10, down=12, n=20, only="peers")
fig("app-login", "talk", "The same password, twice on the wire", "Switch between the two and read the password.", talks=[
    {"name": "Telnet", "actors": [["laptop", "laptop"], ["server", "server"]], "begin": ["Port 23", "Somebody between the two machines can read every packet."], "lines": [
        say("server", "login:", "The server asks", "Telnet sends the screen of a far machine as plain text.", to="laptop"),
        say("laptop", "asha", "The name", "Every key goes over the network as it is typed.", to="server"),
        say("laptop", "rose7", "The password", "Readable for everybody on the way.", to="server", result="the password is known")]},
    {"name": "SSH", "actors": [["laptop", "laptop"], ["server", "server"]], "begin": ["Port 22", "The same listener reads along."], "lines": [
        say("laptop", "key parts", "First agree on a key", "Both sides exchange numbers and work out one secret key from them. The listener cannot.", to="server"),
        say("server", "signature", "Is it the right server?", "The server signs with its private key. The laptop knows the public one.", to="laptop"),
        say("laptop", "9f 02 c1 …", "Name and password", "Everything after this is encrypted, every key typed as well.", to="server", result="the listener learns nothing")]}])
fig("ex-login-count", "talk", "A manager asks a router", talks=[{"name": "SNMP", "actors": [["manager", "host"], ["router", "router"]], "begin": ["UDP, port 161", "Every router counts the bytes on each of its links. SNMP brings these numbers to one place."], "lines": [
    say("manager", "Get in-bytes", "First question", "Each number of the router has a name in a tree, the MIB.", to="router"),
    say("router", "4 000 000", "First answer", "Bytes since it was switched on. Alone this says little.", to="manager", tex="\\text{load} = \\frac{8 \\cdot (n_2 - n_1)}{t \\cdot R}"),
    say("manager", "Get in-bytes", "10 seconds later", "The same question again.", to="router"),
    say("router", "9 000 000", "Second answer", "Now the difference counts: 5 000 000 bytes in 10 s. A byte has 8 bits, and the link could have carried R · t of them.", to="manager", result="40% of 10 Mbps", tex="\\frac{8 \\cdot (9-4) \\cdot 10^6}{10 \\cdot 10^7} = 0.4"),
    say("router", "Trap: link down", "Without being asked", "For something urgent the router speaks first. This goes to port 162.", to="manager")]}])
fig("ex-login-time", "clock", "Our clock is 50 ms behind", "Make the two ways different.", ahead=50, there=8, back=8, think=4)

# Session and presentation
fig("session-resume", "resume", "The line breaks at page 8", "Take the checkpoints away, or set them closer.", pages=10, broke=8, every=3)
fig("ex-resume-turn", "talk", "Whose turn is it?", talks=[{"name": "Token", "actors": [["Asha", "laptop"], ["Ben", "laptop"]], "begin": ["One may speak at a time", "Both work on the same document. If both write at once, one change is lost. So there is one token, and only its owner may write."], "lines": [
    say("Asha", "change 1", "Asha has the token", "She may write.", to="Ben"),
    say("Ben", "token?", "Ben asks for it", "He may ask at any time, but not write.", to="Asha"),
    say("Asha", "token", "She passes it on", "Now she must wait herself.", to="Ben"),
    say("Ben", "change 2", "Ben writes", "The two changes came one after the other, on both machines in the same order.", to="Asha", result="half duplex dialogue")]}])
fig("ex-resume-cost", "resume", "Checkpoints closer together", pages=10, broke=9, every=4)
fig("present-order", "order", "The number 1 arrives as 16777216", "Switch to network order.", tries=["1", "258", "5001"])
fig("ex-form-order", "order", "258 from laptop to server", tries=["258"])
fig("present-utf8", "utf8", "One character, one to four bytes", "Type any character, in any script.", tries=["अ", "A", "é", "😀"])
fig("ex-form-rupee", "utf8", "The rupee sign", tries=["₹"])
fig("present-pack", "pack", "Pack, then lock", "Change the order and compare the lengths.", tries=["AAAAAABBBB", "CCCCCCCCDDDD"])
fig("pack-worth", "worth", "When does packing save time?", "Change the packing speed and the size that is left.", pack=100, left=40)
fig("ex-pack-short", "pack", "Nothing to pack", tries=["NETWORK"])
fig("ex-pack-again", "pack", "Packed, locked, and no pattern left", tries=["AAAABBBBCCCC"])
home = lambda name, column, *rows: {"name": name, "column": column, "rows": [list(r) for r in rows]}
S7 = home("Session", "Today", ("remember a visitor", "cookies", "HTTP forgets each request, so the browser carries a number that names the session."), ("go on after a break", "HTTP Range", "The program asks for the bytes from 4 000 000 on. The checkpoint is the length of what it has."),
    ("call a far function", "RPC", "A library sends the call and waits for the answer, as if the function were here."), ("open and close", "sockets, TLS", "The program opens a connection. TLS can take up an earlier session again without a full handshake."))
P6 = home("Presentation", "Today", ("name the kind", "MIME type", "Content-Type: text/html; charset=utf-8. Used in mail and in HTTP."), ("one form for data", "JSON, XML", "Text that both programs can read, whatever their machines look like inside."),
    ("order of bytes", "htons, htonl", "The program calls them before it fills in a header."), ("compress", "gzip", "The browser says Accept-Encoding: gzip and the server answers packed."), ("encrypt", "TLS", "Between the program and TCP: where these two layers would be."))
fig("present-homes", "homes", "Where did the two layers go?", "Look at the other layer too.", sets=[S7, P6])
fig("ex-homes-tls", "homes", "One secure page, five jobs", sets=[home("https page", "Done by", ("find the server", "DNS", "A name becomes an address."), ("reliable bytes", "TCP", "The transport layer."), ("encrypt", "TLS", "A presentation job, in a library above TCP."), ("resume the key", "TLS", "A session job: a second visit needs no full handshake."), ("name the kind", "HTTP", "A presentation job, in a line of the header."))])

fig("ex-homes-range", "read", "Only the rest, please", talks=[
    {"name": "Request", "from": "The browser", "lines": [["GET /film.mp4 HTTP/1.1", "The same file again", "The first connection broke after 4 MB."], HOST, ["Range: bytes=4000000-", "From here on", "Bytes are counted from 0, so 4 000 000 is the first one that is missing."], EMPTY]},
    {"name": "Answer", "from": "The server", "lines": [["HTTP/1.1 206 Partial", "Only a part", "206 instead of 200: this is not the whole file."], ["Content-Length: 6000000", "What is still to come", "10 MB minus the 4 MB that are there already."], END]}])

# Scenes from everyday life: the problem of each lesson before it has a name
FIGS["cn-11-story-counters"] = tell("Every counter has its own words", "What must both sides have agreed on before?",
    [("you", "person", "You", (0, 1)), ("t", "shop", "Tickets", (2, 0)), ("c", "shop", "Canteen", (2, 1)), ("p", "post", "Parcels", (2, 2))],
    [("you", "t"), ("you", "c"), ("you", "p")], [
    S("“Two to Delhi, please”", "At the ticket counter these four words are enough. Nobody has to explain what they mean.", {"t": "2 tickets"}, [P("a", ("you", "t", .5), "2 Delhi", "now")]),
    S("The same words in the canteen", "They arrive perfectly. But here they mean nothing. Good hearing is not yet understanding.", {"c": "?"}, [P("a", ("you", "c", .5), "2 Delhi", "bad")], result="arrived, not understood"),
    S("People ask back. Programs cannot", "The canteen would say “sorry?” and laugh. A program stops at the first word that it does not expect.", {"c": "stops"}),
    S("So each counter hangs up a list", "Which words exist, in which order they come, and how the answer looks. That list is a protocol.", {"t": "own list", "c": "own list", "p": "own list"}, tones={"t": "done", "c": "done", "p": "done"}),
    S("And a number over each window", "You go to the right window before you speak. In a network, this number is the port.", {"t": "window 1", "c": "window 2", "p": "window 3"}, [P("a", ("you", "c", .5), "2 rotis", "now")], result="right window, right words")])
FIGS["cn-11-story-campus"] = tell("Finding Asha on a large campus", "Who knows the answer, and who only knows whom to ask?",
    [("you", "person", "You", (0, 1)), ("help", "post", "Help desk", (1, 1)), ("gate", "house", "Main gate", (2, 0)), ("dep", "house", "CS office", (2, 1)), ("lab", "house", "Lab 12", (2, 2))],
    [("you", "help"), ("help", "gate"), ("help", "dep"), ("help", "lab")], [
    S("One big book with all names", "First idea: print a list of all 20 000 people and give everyone a copy. On the next day somebody moves, and every copy is wrong.", {"help": "old book"}, result="too big, always out of date"),
    S("Better: ask the main gate", "“Asha, network lab, CS?” The gate does not know Asha. But it knows where the CS office is.", {"help": "asks", "gate": "offices"}, [P("q", ("help", "gate", .5), "?", "now")]),
    S("The CS office knows its labs", "It does not know Asha either. It says: ask in lab 12.", {"dep": "labs"}, [P("q", ("help", "dep", .5), "?", "now")]),
    S("Lab 12 knows its people", "“Asha: phone 4471.” Three short questions, and nobody needed a list of everyone.", {"lab": "Asha 4471"}, [P("q", ("help", "lab", .5), "4471", "done")], result="each knows only its own part"),
    S("The help desk writes it down", "The next visitor who asks for Asha gets the answer at once.", {"help": "Asha 4471", "you": "4471"}, [P("q", ("you", "help", .5), "4471", "done")]),
    S("But only for a while", "Asha will move one day. So each note gets a time: after one hour it is thrown away, and the help desk asks again.", {"help": "for 1 hour"}, result="ask down the line, remember for a time")])
FIGS["cn-11-story-menu"] = tell("Ordering by phone, one dish at a time", "What costs more, the dishes or the calls?",
    [("you", "person", "You", (0, 0)), ("shop", "shop", "Restaurant", (2, 0))], [("you", "shop")], [
    S("You call and say hello", "Before you can order, someone must pick up. That is one trip there and back.", {"you": "trips: 1"}, [P("a", ("you", "shop", .5), "hello", "now")]),
    S("“What is on the menu?”", "The answer is a list. It names 4 dishes, but it is not the food.", {"you": "trips: 2", "shop": "4 dishes"}, [P("a", ("you", "shop", .5), "menu", "done")]),
    S("First way: hang up after each dish", "Hello, one dish, goodbye. Then again hello. 4 dishes cost 4 × 2 trips more.", {"you": "trips: 2 + 8 = 10"}, [P("a", ("you", "shop", .3), "hello", "bad"), P("b", ("you", "shop", .7), "dish 1")], result="half of it is saying hello"),
    S("Second way: stay on the line", "No more hello. Ask for a dish, get it, ask for the next: one trip for each.", {"you": "trips: 2 + 4 = 6"}, [P("b", ("you", "shop", .5), "dish 2", "now")]),
    S("Third way: say all four at once", "You do not wait for the first dish before you ask for the second. One trip brings them all.", {"you": "trips: 2 + 1 = 3"}, [P("a", ("you", "shop", .2), "1", "done"), P("b", ("you", "shop", .4), "2", "done"), P("c", ("you", "shop", .6), "3", "done"), P("d", ("you", "shop", .8), "4", "done")], result="10, 6 or 3 trips for the same meal")])
FIGS["cn-11-story-box"] = tell("A letter for someone who is not at home", "Who is always there, and who is not?",
    [("you", "person", "You", (0, 0)), ("a", "post", "Your post office", (1, 0)), ("b", "post", "Their post office", (2, 0)), ("friend", "person", "Your friend", (3, 0))],
    [("you", "a"), ("a", "b"), ("b", "friend")], [
    S("You carry it there yourself", "Your friend is not at home. You walk back with the letter and try again tomorrow. Perhaps then you have no time.", {"friend": "away"}, [P("m", ("b", "friend", .6), "letter", "bad")], result="both must be there at once"),
    S("A box that is always open", "Your friend's post office takes letters day and night. Now your friend may be away.", {"b": "box, always open"}, [P("m", "b", "letter", "done")]),
    S("And if that office cannot be reached?", "The road is closed today. You do not want to stand there and wait. So you hand the letter to your own post office.", {"a": "keeps trying", "you": "done"}, [P("m", ("you", "a", .5), "letter", "now")], links={"a>b": {"state": "blocked"}}),
    S("Your office brings it to theirs", "It tries again until the road is open. You are asleep by now.", {"you": "asleep", "a": ""}, [P("m", ("a", "b", .5), "letter", "now")]),
    S("Your friend fetches it", "The office does not know when your friend comes home. So here it is the friend who asks: “anything for me?”", {"friend": "back home"}, [P("m", ("b", "friend", .5), "letter", "done")], result="pushed, pushed, then fetched")])
FIGS["cn-11-story-date"] = tell("“See you on 03/04”", "All signs arrived. What went wrong?",
    [("you", "person", "You, in India", (0, 0)), ("friend", "person", "Friend, in the USA", (2, 0))], [("you", "friend")], [
    S("You write a date", "“See you on 03/04.” Every sign arrives without a mistake.", {"you": "3 April"}, [P("a", ("you", "friend", .5), "03/04", "now")]),
    S("Your friend stands there in March", "In the USA the month comes first. The same signs, another meaning.", {"friend": "4 March"}, result="right bits, wrong meaning"),
    S("Agree on one form for the way", "Year, month, day: 2027-04-03. At home each one may write as they like. Only the form on the way is fixed.", {"friend": "3 April"}, [P("a", ("you", "friend", .5), "2027-04-03", "done")]),
    S("Now you read a long list to each other", "50 lines by phone. After line 40 the call breaks. Start again at line 1?", {"you": "read 40 lines", "friend": "sure of ?"}, [P("b", ("you", "friend", .5), "line 40", "bad")], links={"you>friend": {"state": "cut"}}, result="40 lines for nothing"),
    S("Better: “all well up to line 30”", "You had agreed on this from time to time. After the break you go on with line 31.", {"you": "go on at 31", "friend": "sure of 30"}, [P("b", ("you", "friend", .5), "line 31", "done")], result="one form, and fixed points on the way")])


def text(v):
    return json.dumps(v, ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    folder = os.path.join(ROOT, "content/gate-notes/cn/machines")
    if "--write" in sys.argv:
        os.makedirs(folder, exist_ok=True)
        for name, v in FIGS.items():
            open(os.path.join(folder, f"{name}.json"), "w", encoding="utf-8").write(text(v))
    on_disk = {f[:-5] for f in os.listdir(folder) if f.startswith("cn-11-")}
    assert on_disk == set(FIGS), sorted(on_disk ^ set(FIGS))
    assert all(open(os.path.join(folder, f"{n}.json"), encoding="utf-8").read() == text(v) for n, v in FIGS.items()), "run _figs11.py --write"
    print(f"{len(FIGS)} figure files")
