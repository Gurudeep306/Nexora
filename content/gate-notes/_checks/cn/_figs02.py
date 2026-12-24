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

# ── 2  Framing ──────────────────────────────────────────────────────────────
FLAG = "01111110"
add("stuff", "framing/stuffing", "The sender puts a 0 after every full run of 1s", "Type your own bits, or change the flag, and say where the 0s go.", tries=["0111110111110", "111111111111", "0101101"], flags=[FLAG, "0111", "01110"])
add("unstuff", "framing/stuffing", "The receiver takes the extra 0s out", "Type bits with 0s after five 1s and strike them first yourself.", tries=["01111100101", "1111100111110"], receive=True)
add("ex-eight-ones", "framing/stuffing", "The count starts again after the 0", tries=["11111111"], flags=[FLAG])
add("ex-back", "framing/stuffing", "The last 0 goes too", tries=["1111100111110"], receive=True)
add("ex-other-flag", "framing/stuffing", "Three 1s in the flag, so stuff after two", tries=["110111"], flags=["01110", "0111", FLAG])
add("ex-flag-inside", "framing/stuffing", "The flag as data", tries=["01111110"], flags=[FLAG])
add("ex-all-stations", "framing/stuffing", "The address field is stuffed too", tries=["11111111"], flags=[FLAG])
add("count", "framing/count", "One damaged length, and every later frame is lost", "Set the damaged length to its true value 3 and see the frames come back.", sizes=[4, 3, 5, 3], broken=1, says=5)
add("ex-lost-length", "framing/count", "The second length arrives as 4", sizes=[5, 3, 4, 4], broken=1, says=4)
add("bytes", "framing/bytes", "An escape byte before every special byte", "Type A to Z. F is the flag, E the escape byte. Say the length first.", tries=["A F E B", "A B C", "E E E"])
add("ex-two-flags", "framing/bytes", "Every data byte is a flag", tries=["F F"])
add("ex-unescape", "framing/bytes", "The byte after an E is taken as it is", tries=["E F A"])
add("ex-ppp-bytes", "framing/bytes", "Flag, letter, escape", "F stands for 7E, E for 7D and A for 41.", tries=["F A E"])
add("links", "framing/links", "HDLC and PPP, field over field")
add("ex-both-ways", "window/piggy", "An answer rides home on data", "Let B's data be ready later. When does the answer go alone?", ready=20, patience=10)

if __name__ == "__main__":
    FIGS.write()
