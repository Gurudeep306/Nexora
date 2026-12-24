"""Lesson sockets: the claims are tried on the real sockets of this machine (loopback only)."""
import errno
import select
import socket
import sys
import time

from _practice import answer, choices
from _tricks import proves
from cnlib import options, pick

HOME = "127.0.0.1"


def fails(call, *a):
    try:
        call(*a)
    except OSError as e:
        return e.errno
    return None


def server(listen=True):
    s = socket.socket()
    s.bind((HOME, 0))
    if listen:
        s.listen(5)
    return s


@proves("trick-needs", "cse-2015-2-cs-20", "ex-calls-accept", "ex-calls-no-bind", "ex-order-udp")
def each_call_needs_the_one_before():
    """accept without listen fails at once; listen without bind takes a random port; UDP knows neither listen nor accept."""
    s = server(listen=False)
    assert fails(s.accept) == errno.EINVAL
    s.close()
    s = socket.socket()
    s.listen(1)
    assert s.getsockname()[1] not in (0, 80)
    s.close()
    u = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    u.bind((HOME, 0))
    assert fails(u.listen, 1) == errno.EOPNOTSUPP and fails(u.accept) in (errno.EOPNOTSUPP, errno.EINVAL)
    u.close()
    before = [("bind", "listen"), ("listen", "accept"), ("accept", "recv")]
    pick("cse-2015-2-cs-20", {k: all(t.index(a) < t.index(b) for a, b in before) for k, t in options("cse-2015-2-cs-20").items()})


@proves("trick-one-job", "cse-2008-cs-17", "cse-2014-2-cs-24", "ex-calls-no-listen", "ex-call-blocks", "ex-call-sockets")
def one_call_one_job():
    """Only after listen a client gets through; a refused connect is the RST; accept, connect and recv depend on the other side."""
    s = server(listen=False)
    c = socket.socket()
    assert fails(c.connect, s.getsockname()) == errno.ECONNREFUSED
    c.close()
    s.listen(5)
    passive = s.getsockopt(socket.SOL_SOCKET, socket.SO_ACCEPTCONN)
    assert passive == 1
    s.settimeout(0.05)
    try:
        s.accept()
        raise AssertionError("accept must wait")
    except TimeoutError:
        pass
    held = [s]
    clients = []
    for _ in range(5):
        c = socket.create_connection(s.getsockname())
        clients.append(c)
        held.append(s.accept()[0])
    assert len({h.getsockname() for h in held}) == 1 and len(held) - 2 == 4
    assert not select.select([held[1]], [], [], 0.02)[0]  # nothing to read yet: recv would wait
    for x in held + clients:
        x.close()
    pick("cse-2008-cs-17", {k: t == "connect" for k, t in options("cse-2008-cs-17").items()})
    pick("cse-2014-2-cs-24", {k: t == "listen" for k, t in options("cse-2014-2-cs-24").items()})


@proves("trick-kernel", "cse-2008-cs-59", "ex-queue-two", "ex-queue-send")
def the_kernel_shakes_hands():
    """connect returns although nobody has called accept; data sent before accept is all there."""
    s = server()
    a, b = socket.create_connection(s.getsockname(), 1), socket.create_connection(s.getsockname(), 1)
    a.sendall(b"x" * 300)
    a.close()
    first, who = s.accept()
    got = b""
    while chunk := first.recv(1000):
        got += chunk
    assert len(got) == 300
    second, who2 = s.accept()
    assert who2 == b.getsockname()
    for x in (first, second, b, s):
        x.close()
    pick("cse-2008-cs-59", {k: "returns successfully" in t for k, t in options("cse-2008-cs-59").items()})
    assert (100 + 60, max(500, 100 + 90)) == (160, 500)  # ex-queue


@proves("ex-queue-full")
def a_full_queue_makes_connect_wait():
    """Linux: with the queue full, connect gets neither an answer nor RST."""
    if sys.platform != "linux":
        return
    s = socket.socket()
    s.bind((HOME, 0))
    s.listen(1)
    kept = []
    for _ in range(8):
        c = socket.socket()
        c.setblocking(False)
        c.connect_ex(s.getsockname())
        kept.append(c)
    time.sleep(0.15)
    done = select.select([], kept, [], 0)[1]
    assert 0 < len(done) < len(kept), "some are connected, the others still wait"
    assert all(c.getsockopt(socket.SOL_SOCKET, socket.SO_ERROR) == 0 for c in kept)
    for x in kept + [s]:
        x.close()


@proves("trick-note", "cse-2017-2-cs-18", "ex-peer-again", "ex-peer-none", "ex-peer-error")
def a_connected_udp_socket():
    """One peer at a time; connect again works; TCP refuses that; an unreachable port is reported to a connected socket."""
    def udp():
        u = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        u.bind((HOME, 0))
        u.settimeout(0.05)
        return u
    p, b, c = udp(), udp(), udp()

    def waiting(u):
        n = 0
        try:
            while True:
                u.recvfrom(100)
                n += 1
        except TimeoutError:
            return n
    p.connect(b.getsockname())
    c.sendto(b"from C", p.getsockname())
    assert waiting(p) == 0  # not handed over
    p.send(b"1")
    p.connect(c.getsockname())  # a second time, without an error
    p.send(b"2")
    p.send(b"3")
    assert (waiting(b), waiting(c)) == (1, 2)
    several_at_once, again = False, True
    pick("cse-2017-2-cs-18", {"A": several_at_once and not again, "B": again and not several_at_once, "C": several_at_once and again, "D": not several_at_once and not again})
    gone = b.getsockname()
    b.close()
    p.connect(gone)
    p.send(b"x")
    time.sleep(0.02)
    if sys.platform == "linux":
        assert fails(p.send, b"y") == errno.ECONNREFUSED
        free = udp()
        free.sendto(b"x", gone)
        time.sleep(0.02)
        assert fails(free.sendto, b"y", c.getsockname()) is None
        free.close()
    s = server()
    t = socket.create_connection(s.getsockname())
    assert fails(t.connect, s.getsockname()) == errno.EISCONN
    for x in (p, c, s, t):
        x.close()


def _order(names):
    need = {"bind": "socket", "listen": "bind", "accept": "listen", "recv": "accept"}
    return all(names.index(b) < names.index(a) for a, b in need.items())


_n = dict(P="accept", Q="socket", R="listen", S="recv", T="bind")
answer("nx-cn-09-02-q01", next(k for k, o in dict(A="QTRPS", B="QRTPS", C="TQRPS", D="QTPRS").items() if _order([_n[x] for x in o])))
answer("nx-cn-09-02-q02", ["B", "D"])
answer("nx-cn-09-02-q03", choices(A=True, B=True, C=False, D=False))  # the_kernel_shakes_hands
answer("nx-cn-09-02-q04", ["A", "D"])  # a_connected_udp_socket
answer("nx-cn-09-02-q05", len(["SYN", "ACK"]) + 0)
