"""Shared tools of the Databases checks.

    from dbmslib import BANK, key, options, pick, matching
    key("cse-1999-a-24", "B")                         # fails unless the bank's key is what was worked out here
    pick("it-2006-cs-60", {"A": False, "B": True, ...})  # one entry for every option

Tools that one topic needs go in its own `_lib_<topic>.py`. This file is shared: add, never change.
"""
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
BANK = {q["id"]: q for q in json.load(open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8"))["questions"]}


def key(qid, worked_out):
    """The bank's key must be what was worked out here, or hold it when it is a range ("0.40 to 0.46")."""
    bank = BANK[qid]["answer"]
    if " to " in str(bank):
        low, high = map(float, bank.split(" to "))
        assert low <= float(worked_out) <= high, f"{qid}: the bank says {bank}, worked out {worked_out}"
        return
    if isinstance(bank, str) and ";" in bank:  # several letters, with or without spaces
        bank = ";".join(x.strip() for x in bank.split(";"))
    assert bank == worked_out or str(bank) == str(worked_out), f"{qid}: the bank says {bank}, worked out {worked_out}"


def options(qid):
    return {o["l"]: o["t"] for o in BANK[qid]["options"]}


def pick(qid, holds):
    """holds: {letter: bool} for every option. The letters that hold must be the key."""
    assert set(holds) == set(options(qid)), qid
    got = [letter for letter, ok in holds.items() if ok]
    key(qid, got if isinstance(BANK[qid]["answer"], list) else ";".join(got))


def matching(qid, pairs, read):
    """The one option whose pairs are all right. read: option text -> {item: match}."""
    pick(qid, {letter: read(text) == pairs for letter, text in options(qid).items()})
