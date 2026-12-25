"""Layers, headers and switches: the facts chapter 1 leans on, each written down once, and small machines built on them."""
from collections import namedtuple

ORDER = ["physical", "data link", "network", "transport", "application"]
OSI = ["physical", "data link", "network", "transport", "session", "presentation", "application"]

# What a layer reaches: a signal, the next machine, the far host, the far process, the words of programs.
REACH = {"signal": "physical", "next machine": "data link", "far host": "network", "process": "transport", "meaning": "application"}
JOBS = {
    "bit timing": "signal", "voltage of a bit": "signal",
    "framing": "next machine", "frame check": "next machine", "sharing a cable": "next machine", "flow control on one link": "next machine",
    "routing": "far host", "host to host delivery": "far host",
    "ports": "process", "end to end check": "process", "process to process delivery": "process",
    "names": "meaning", "web pages": "meaning",
}

# A protocol: what carries it, whether it has ports of its own, and whom it speaks for.
Protocol = namedtuple("Protocol", "carrier ports job")
PROTOCOLS = {
    "Ethernet": Protocol(None, False, "framing"), "PPP": Protocol(None, False, "framing"),
    "IP": Protocol("Ethernet", False, "host to host delivery"), "ICMP": Protocol("IP", False, "host to host delivery"),
    "OSPF": Protocol("IP", False, "routing"), "RIP": Protocol("UDP", False, "routing"), "BGP": Protocol("TCP", False, "routing"),
    "TCP": Protocol("IP", True, "process to process delivery"), "UDP": Protocol("IP", True, "process to process delivery"),
    "DNS": Protocol("UDP", False, "names"), "HTTP": Protocol("TCP", False, "web pages"),
    "SMTP": Protocol("TCP", False, "web pages"), "FTP": Protocol("TCP", False, "web pages"),
}

BITS = {"port": 16, "MAC": 48, "IPv4": 32, "IPv6": 128, "TCP sequence number": 32, "TTL": 8, "Protocol": 8, "Next Header": 8}
HEADER = {"TCP": 20, "UDP": 8, "IP": 20, "Ethernet": 14}
FRAME_CHECK = 4
UNIT = {None: "message", "TCP": "segment", "UDP": "datagram", "IP": "packet", "Ethernet": "frame"}


def layer_of_job(job):
    return REACH[JOBS[job]]


def layer_of(protocol):
    return layer_of_job(PROTOCOLS[protocol].job)


def number(layer):
    """The number of a layer, counted from the wire."""
    return OSI.index(layer) + 1


def wrap(data, transport):
    """The names and lengths of what is made on the way down, as (unit, bytes)."""
    size, made = data, [(UNIT[None], data)]
    for header in (transport, "IP", "Ethernet"):
        size += HEADER[header] + (FRAME_CHECK if header == "Ethernet" else 0)
        made.append((UNIT[header], size))
    return made


def unwrap(frame, transport):
    """The data in a frame: the headers come off, the outermost first."""
    for header in ("Ethernet", "IP", transport):
        frame -= HEADER[header] + (FRAME_CHECK if header == "Ethernet" else 0)
    return frame


def walk(path):
    """Visits to (network, data link) on a path such as ["host", "switch", "router", "host"]: each machine is visited by itself."""
    network = link = 0
    for i, machine in enumerate(path):
        link += (i > 0) + (i < len(path) - 1)
        network += machine != "switch"
    return network, link


def reads(depth):
    """The kinds of address that a device sees when it looks up to layer `depth`."""
    return [name for name, layer in (("MAC", 2), ("IP", 3), ("port", 4), ("words", 7)) if layer <= depth]


def follow(tables, wires, switch, port, vc):
    """Follow a virtual circuit packet. tables: switch -> {(in port, in number): (out port, out number)};
    wires: (switch, out port) -> (switch, in port), or nothing when a host is there."""
    seen = []
    while True:
        port, vc = tables[switch][port, vc]
        seen.append(vc)
        if (switch, port) not in wires:
            return seen
        switch, port = wires[switch, port]
