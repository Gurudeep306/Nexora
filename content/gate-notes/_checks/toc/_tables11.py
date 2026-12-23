"""Writes the decidability table for the revision figures from _decidability.py.

    python3 content/gate-notes/_checks/toc/_tables11.py --write
"""
import os
import pathlib
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _decidability import CELLS, GIVEN, decidable

OUT = pathlib.Path(__file__).resolve().parents[4] / "client/src/motion/revision/decidableTable.ts"


def as_typescript():
    q = lambda s: "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"
    out = ["/* Written by content/gate-notes/_checks/toc/_tables11.py --write. Do not edit by hand. */",
           "export const DECIDABLE: Record<string, Record<string, [boolean, string]>> = {"]
    for g in GIVEN:
        out.append(f"  {g}: {{")
        out += [f"    {row}: [{'true' if decidable(row, g) else 'false'}, {q(cells[g][1])}]," for row, cells in CELLS.items()]
        out.append("  },")
    return "\n".join([*out, "}", ""])


if __name__ == "__main__":
    if "--write" in sys.argv:
        OUT.write_text(as_typescript(), encoding="utf-8")
