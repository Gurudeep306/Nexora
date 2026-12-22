"""Every trick is proved: where it works, and where it is said to fail (docs/gate/toc/BENCHMARK.md §6).

    from _tricks import finish, proves

    @proves("trick-no-op", "it-2006-cs-3")
    def delete_what_does_nothing():
        assert ...

    finish("02-finite-automata")   # fails while a trick or an embedded past question has no proof
"""
import glob
import os
import re

from toclib import ROOT

_proved = set()


def proves(*ids):
    """Runs the function at once and records which tricks (block ids) and past questions it proves."""
    def run(check):
        assert check.__doc__, f"{check.__name__}: say in a docstring what is proved"
        check()
        _proved.update(ids)
        return check
    return run


def finish(folder):
    """Every :::trick and every embedded past question of the chapter has a proof, and no proof is left over."""
    text = "".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(ROOT, "content/gate-notes/toc", folder, "*.md"))))
    tricks = set(re.findall(r'^:{3,}trick\{[^}\n]*#([a-z0-9-]+)', text, re.M))
    asked = set(re.findall(r'^:{3,}pyq\{[^}\n]*\bid="([^"]+)"', text, re.M))
    need = tricks | asked
    assert not need - _proved, f"no proof yet: {sorted(need - _proved)}"
    assert not _proved - need, f"proved but not used: {sorted(_proved - need)}"
    print(f"{len(tricks)} tricks and the tricks of {len(asked)} past questions proved")
