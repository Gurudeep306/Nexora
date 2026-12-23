"""The past questions and the practice questions, for the checks of chapters 1 and 2."""
import json
import os

from cdlib import ROOT

BANK = {q["id"]: q for q in json.load(open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8"))["questions"]}


def key(qid, worked_out):
    """The bank's key must be what was worked out here."""
    bank = BANK[qid]["answer"]
    assert bank == worked_out or str(bank) == str(worked_out), f"{qid}: the bank says {bank}, worked out {worked_out}"


def options(qid):
    return {o["l"]: o["t"] for o in BANK[qid]["options"]}


def pick(qid, holds):
    """holds: {letter: bool} for every option. The letters that hold must be the key."""
    assert set(holds) == set(options(qid)), qid
    got = [l for l, ok in holds.items() if ok]
    key(qid, got if isinstance(BANK[qid]["answer"], list) else ";".join(got))


def matching(qid, pairs, read):
    """The one option whose pairs are all right. read: option text -> {item: match}."""
    pick(qid, {l: read(t) == pairs for l, t in options(qid).items()})


class Practice:
    """The practice questions of a chapter; every one must be worked out."""

    def __init__(self, folder):
        path = os.path.join(ROOT, "content/gate-notes/cd", folder, "practice.json")
        self.all = {q["id"][-6:]: q for q in json.load(open(path, encoding="utf-8"))}
        self.left = set(self.all)

    def options(self, k):
        return {o["l"]: o["t"].strip("`") for o in self.all[k]["options"]}

    def is_(self, k, answer):
        q = self.all[k]
        if q["type"] == "MSQ":
            answer = [l for l in "ABCDE" if answer.get(l)] if isinstance(answer, dict) else sorted(answer)
        elif isinstance(answer, dict):
            [answer] = [l for l, ok in answer.items() if ok]
        assert q["answer"] == answer, f"{k}: the file says {q['answer']}, worked out {answer}"
        for w in q["common_wrong"]:
            assert str(w["answer"]) != str(answer) and w["why"], f"{k}: a wrong answer that is right"
        self.left.discard(k)

    def done(self):
        assert not self.left, f"not worked out: {sorted(self.left)}"
        print(f"{len(self.all)} practice questions worked out")
