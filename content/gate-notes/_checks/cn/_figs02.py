"""The figures of chapter 2, written to cn/machines/cn-02-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cn/_figs02.py

Every bit string, word and generator stands here once: the check scripts work on the same data.
"""
from _lib_link_figs import Figures

FIGS = Figures("02")
add = FIGS.add


def serial(name, title, data, parity, stop, baud, hint=None):
    add(name, "framing/serial", title, hint, data=data, parity=parity, start=1, stop=stop, baud=baud)


# ── 1  Bits, baud and start bits ────────────────────────────────────────────
serial("serial", "One character on its way out of the port", "01101011", "odd", 2, 3600, "Change parity, stop bits and baud. Say the characters per second before the last step.")
serial("ex-seven", "Seven data bits between start and stop", "1100101", "none", 1, 1800)
serial("ex-baud-back", "Ten bits for each character", "10011010", "none", 1, 6000, "Set the baud and watch the characters per second.")
serial("ex-stream", "The parity bit looks at the data only", "1011001", "even", 2, 2400, "Type your own data and say the parity bit first.")
add("clock", "framing/clock", "Two clocks that do not agree", "Find the largest error at which the last bit is still read rightly.", data="10110010", drift=6)
add("ex-short", "framing/clock", "A short character on a poor clock", "Compare 7% with 8%.", data="10110", drift=7)
add("flat", "framing/codes", "One level for each bit: NRZ, NRZ-I and AMI", "Type a long run of 0s, then a long run of 1s. Which code goes flat?", bits=["10110001", "00000000", "11111111"], codes=["nrz", "nrzi", "ami"])
add("edges", "framing/codes", "An edge in every bit: RZ and the two Manchester codes", "Try all 0s: every bit still has its edge.", bits=["10110001", "00000000", "11111111"], codes=["rz", "manchester", "differential"])
add("ex-baud", "framing/codes", "Two signals for each bit", bits=["1100", "1010"], codes=["nrz", "manchester"])
add("ex-nrzi", "framing/codes", "A change is a 1, no change is a 0", "Cover the bits and read them from the line.", bits=["101001"], codes=["nrzi"])
add("ex-ami", "framing/codes", "The 1s take turns", "Add a 1 and say its sign.", bits=["10110"], codes=["ami"])
add("ex-four-five", "framing/strike", "Strike out words with too many 0s at an end", "Allow one 0 less and count again.", front=1, back=2)
add("ex-swapped", "framing/codes", "The move in the middle, or the edge at the start", "Turn both waves upside down in your head. Which one still says 1011?", bits=["1011"], codes=["manchester", "differential"])

if __name__ == "__main__":
    FIGS.write()
