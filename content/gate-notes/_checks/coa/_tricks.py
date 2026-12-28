"""Every trick is proved, where it works and where it is said to fail, and every folded example is worked out
(docs/gate/toc/BENCHMARK.md §5 and §6, docs/gate/cn/BENCHMARK.md).

    from _tricks import finish, proves

    @proves("trick-stride", "cse-2006-cs-9")
    def the_program_counter_moves_in_strides():
        assert ...

    finish("02-the-whole-computer")   # fails while a trick, a folded example or a past question has no proof
    finish("02-the-whole-computer/02-instruction-cycle")   # the same for one lesson, when each lesson has a check of its own
"""
import glob
import os
import re

from coalib import ROOT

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
    """Every :::trick, every folded :::example and every embedded past question of the chapter has a proof, and no proof is left over."""
    files = sorted(glob.glob(os.path.join(ROOT, "content/gate-notes/coa", folder + ".md" if "/" in folder else os.path.join(folder, "*.md"))))
    assert files, f"there is no lesson {folder}"
    text = "".join(open(f, encoding="utf-8").read() for f in files)
    tricks = set(re.findall(r'^:{3,}trick\{[^}\n]*#([a-z0-9-]+)', text, re.M))
    asked = set(re.findall(r'^:{3,}pyq\{[^}\n]*\bid="([^"]+)"', text, re.M))
    more = {m for line in re.findall(r'^:{3,}example\{([^\n]*view="row"[^\n]*)\}', text, re.M) for m in re.findall(r"#([a-z0-9-]+)", line)[:1]}
    need = tricks | asked | more
    assert not need - _proved, f"no proof yet: {sorted(need - _proved)}"
    assert not _proved - need, f"proved but not used: {sorted(_proved - need)}"
    print(f"{len(tricks)} tricks and the tricks of {len(asked)} past questions proved, {len(more)} examples worked out")
    _proved.clear()  # one file may prove several lessons, one after the other
