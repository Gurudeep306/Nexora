"""The figures of chapter 3, written to cn/machines/cn-03-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cn/_figs03.py

Every bit string, word and generator stands here once: the check scripts work on the same data.
"""
from _lib_link_figs import Figures

FIGS = Figures("03")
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
add("lengths", "framing/count", "One damaged length, and every later frame is lost", "Set the damaged length to its true value 3 and see the frames come back.", sizes=[4, 3, 5, 3], broken=1, says=5)
add("ex-lost-length", "framing/count", "The second length arrives as 4", sizes=[5, 3, 4, 4], broken=1, says=4)
add("bytes", "framing/bytes", "An escape byte before every special byte", "Type A to Z. F is the flag, E the escape byte. Say the length first.", tries=["A F E B", "A B C", "E E E"])
add("ex-two-flags", "framing/bytes", "Every data byte is a flag", tries=["F F"])
add("ex-unescape", "framing/bytes", "The byte after an E is taken as it is", tries=["E F A"])
add("ex-ppp-bytes", "framing/bytes", "Flag, letter, escape", "F stands for 7E, E for 7D and A for 41.", tries=["F A E"])
add("links", "framing/links", "HDLC and PPP, field over field")
add("ex-both-ways", "window/piggy", "An answer rides home on data", "Let R2's data be ready later. When does the answer go alone?", ready=20, patience=10)

# ── 3  Distance ─────────────────────────────────────────────────────────────
CODES = {
    "four": "00000 00111 11100 11011".split(),
    "parity": "0000 0011 0101 0110 1001 1010 1100 1111".split(),
    "five times": "00000 11111".split(),
    "closed": "000000 110100 011010 101110".split(),
}
add("distance", "framing/distance", "Count the places that differ", "Change one bit of a word and say the new distance.", a="00111", b="11100")
add("balls", "framing/balls", "The walk from one codeword to the nearest other one", "Try the other codes, or write your own words of equal length.", codes=[{"name": n, "words": w} for n, w in CODES.items() if n != "closed"])
add("ex-two-words", "framing/distance", "XOR marks the differences", a="101101", b="110100")
add("ex-parity-bit", "framing/balls", "One parity bit: every pair is at least 2 apart", codes=[{"name": "parity", "words": CODES["parity"]}])
add("ex-repeat", "framing/balls", "Every bit five times", codes=[{"name": "five times", "words": CODES["five times"]}])
add("ex-closed", "framing/balls", "The lightest word gives the distance", codes=[{"name": "closed", "words": CODES["closed"]}])
add("ex-both", "framing/balls", "Distance 4: repair one, notice two", codes=[{"name": "d = 4", "words": "00000000 00001111 11110000 11111111".split()}])
BLOCK = ["1011", "0100", "1110"]
add("two-way", "framing/twoWay", "Rows and columns cross at the wrong bit", "Count the bits row by row, 5 to a row, and flip others.", rows=BLOCK, wrong=["8", "7, 9", "1, 3, 6, 8"])
add("ex-same-row", "framing/twoWay", "Two wrong bits in one row", rows=BLOCK, wrong=["7, 9"])
add("ex-rectangle", "framing/twoWay", "Four corners of a rectangle", "Move one corner and see the counts turn odd.", rows=BLOCK, wrong=["1, 3, 6, 8"])
add("ex-three-rows", "framing/twoWay", "Three wrong bits in one column", rows=BLOCK, wrong=["2, 7, 12"])
add("ex-span", "framing/distance", "The XOR of two codewords", a="101100", b="011010")

# ── 4  The Hamming code ─────────────────────────────────────────────────────
add("count", "framing/checkBits", "Every place needs an answer of its own", "Set 11, then 12 data bits. What happens?", data=16)
add("ex-four-data", "framing/checkBits", "Eight answers for eight needs", data=4)
add("ex-byte", "framing/checkBits", "A byte needs four checks", data=8)
add("place", "framing/hamming", "Each check bit makes its own places even", "Type your own data. Say each check bit before the step.", data=["1011", "0110", "11001"])
add("ex-eight", "framing/hamming", "Twelve places for one byte", data=["10110101"])
add("ex-reversed", "framing/hamming", "Data 0, 1, 1, 0 from place 3 on", data=["0110"])
add("ex-unknown", "framing/hamming", "The finished word, to compare", data=["1011"])
add("repair", "framing/hamming", "The failed checks add up to the place", "Flip another place and find it from the checks alone.", data=["1011", "0110"], wrong=["5", "4", "7"])
add("ex-check-bit", "framing/hamming", "Only check 4 fails", data=["1011"], wrong=["4"])
add("ex-from-behind", "framing/hamming", "The same word with place 1 first", data=["0110"], wrong=["6"])
add("ex-innocent", "framing/hamming", "Two wrong bits, one innocent bit flipped", data=["1011"], wrong=["3, 5"])
add("ex-nowhere", "framing/hamming", "The checks name a place that is not there", data=["10110101"], wrong=["5, 8"])

# ── 5  CRC ──────────────────────────────────────────────────────────────────
G3 = "1011"
add("divide", "framing/crc", "Long division, one XOR at a time", "Try your own message and generator. Say the remainder first.", messages=["1101", "11010011", "100100"], generators=[G3, "1001", "10011"])
add("ex-degree", "framing/crc", "Four zeros for a generator of degree 4", messages=["1101011"], generators=["10011"])
add("ex-zero", "framing/crc", "The remainder is 000 and is sent", messages=["10110"], generators=[G3])
add("ex-receive", "framing/crc", "The receiver divides what arrived", "Flip nothing, or another bit, and look at the remainder.", messages=["1101"], generators=[G3], wrong=["6"])
add("ex-options", "framing/crc", "The one frame that divides", messages=["1001"], generators=[G3])
add("ex-fold", "framing/crc", "The division that folding saves", messages=["10111"], generators=["1001"])
add("catches", "framing/catches", "All error patterns of a frame, tried one by one", "Compare a generator with three terms and one with four.", generators=[G3, "11101", "10011"])
add("ex-terms", "framing/catches", "Four terms: every odd number of errors is caught", generators=["11101"])
add("ex-like-g", "framing/crc", "An error that is a multiple of G", "Flip one bit fewer. Is it noticed now?", messages=["1101"], generators=[G3], wrong=["2, 4, 5"])
add("ex-seven-apart", "framing/crc", "Two wrong bits, seven places apart", messages=["10110"], generators=[G3], wrong=["1, 8"])
add("ex-share", "framing/catches", "Of the bursts with 5 bits, one in eight passes", generators=["10011"])

# ── 6  The Internet checksum ────────────────────────────────────────────────
add("sum", "framing/checksum", "The carry walks round to the other end", "Write your own words. Add them before you play.", words=["8A3C 9512 4001", "FFFF 0001", "1234 5678 9ABC"])
add("ex-four-bits", "framing/checksum", "The same rule with 4 bits", words=["1011 0110 1100"], bits=4)
add("ex-receiver", "framing/checksum", "Sender and receiver add the same words", words=["4500 0030 F21C"])
add("ex-unseen", "framing/checksum", "Two different messages, one checksum", "Play both and compare the results.", words=["3A01 1200", "3A02 11FF"])
add("ex-ttl", "framing/checksum", "The word falls by 0100, the checksum grows by 0100", "Play both and compare the results.", words=["4006 B1E6", "3F06 B1E6"])
add("ex-all-ones", "framing/checksum", "0000 and FFFF count the same", "Play both and compare the results.", words=["0000 4A3B", "FFFF 4A3B"])
add("both", "framing/checks", "One bit flips, then two words change places", words=["01001000", "01001001", "00100001"])
add("ex-swap", "framing/checks", "The sum does not see the order", words=["10100101", "00001111", "11000011"])
add("ex-every-hop", "framing/hops", "Three checks on the way through three routers")

if __name__ == "__main__":
    FIGS.write()
