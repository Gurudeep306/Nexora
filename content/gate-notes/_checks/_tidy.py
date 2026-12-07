"""Clean float noise out of generated figure JSON.

Python prints some sums as 0.30000000000000004 or 0.09999999999999998, and a
figure would show that to students. Every figure writer passes its JSON text
through tidy() before writing, so a number with six or more 0s or 9s in a row
is rounded to six places and trailing zeros are dropped (0.1, 67.2, 78.65).
"""
import re

_NOISE = re.compile(r"(?<![\d.])(\d+\.\d*(?:9{6,}|0{6,})\d+)(?![\d.])")


def _round(m):
    return ("%.6f" % round(float(m.group(1)), 6)).rstrip("0").rstrip(".")


def tidy(text: str) -> str:
    return _NOISE.sub(_round, text)
