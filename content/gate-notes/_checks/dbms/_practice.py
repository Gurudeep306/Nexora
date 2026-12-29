"""Practice questions of the course: `answer(id, value)` compares the key in the file with a value that was worked out."""
import glob
import json
import os

from dbmslib import ROOT

BANK = {q["id"]: q for f in glob.glob(os.path.join(ROOT, "content/gate-notes/dbms/*/practice.json")) for q in json.load(open(f, encoding="utf-8"))}
_checked = set()


def choices(**truth):
    """The letters whose statement is true."""
    return [k for k, v in truth.items() if v]


def answer(qid, value):
    q = BANK[qid]
    assert q["answer"] == value, f"{qid}: the key is {q['answer']}, worked out {value}"
    if q["type"] == "MSQ":
        assert value == sorted(value)
    _checked.add(qid)


def near(qid, value):
    """A key with a range [low, high], for answers that are rounded."""
    low, high = BANK[qid]["answer"]
    assert low <= value <= high, f"{qid}: the key is {low} to {high}, worked out {value}"
    _checked.add(qid)


def all_answered(prefix):
    left = sorted(i for i in BANK if i.startswith(prefix) and i not in _checked)
    assert not left, f"no check for {left}"
    print(f"{sum(i.startswith(prefix) for i in _checked)} practice answers worked out")
