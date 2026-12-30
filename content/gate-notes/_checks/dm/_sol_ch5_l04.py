"""The solutions of the PYQs of dm/05-algebraic-structures/04-modular-rings-fields: those of the bank, opened with the concept that is
tested, and with the pitfalls that were missing. Every key is re-derived in l5_04_modular.py."""
from dmlib import revise

SOLUTIONS = {
    "cse-1994-b-38": revise("cse-1994-b-38", "a ring in which every element is its own square"),
    "it-2007-cs-16": revise("it-2007-cs-16", "the order of a number modulo a prime", pitfalls=[
        "Stopping at $3^8 \\equiv 16$ and taking 16 for 1. It is $-1$; one more squaring gives 1.", "Answering 16 only because of Fermat. Fermat says that 16 works, not that it is the smallest. The divisors 1, 2, 4, 8 must fail."]),
    "it-2008-it-26": revise("it-2008-it-26", "the test for a subfield"),
    "cse-2016-2-cs-29": revise("cse-2016-2-cs-29", "a large power modulo a prime", pitfalls=[
        "Reducing the exponent modulo 17: $99 \\equiv 14$ leads to a wrong value. The exponent runs modulo 16, or modulo the order 4.", "Leaving the answer as $-64$ or $-13$. The question wants a number from 0 to 16."]),
    "cse-2019-cs-21": revise("cse-2019-cs-21", "a large power modulo a prime"),
}
