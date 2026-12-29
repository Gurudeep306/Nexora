"""Every trick is proved, where it works and where it is said to fail, and every folded example is worked out
(docs/gate/toc/BENCHMARK.md §5 and §6, docs/gate/dbms/BENCHMARK.md).

    from _tricks import finish, proves

    @proves("trick-only-left", "cse-1999-a-24")
    def only_left_is_in_every_key():
        assert ...

    finish("07-functional-dependencies")   # fails while a trick, a folded example or a past question has no proof
"""
import glob
import os
import re

from dbmslib import ROOT

_proved = set()


def proves(*ids):
    """Runs the function at once and records which tricks (block ids) and past questions it proves."""
    def run(check):
        assert check.__doc__, f"{check.__name__}: say in a docstring what is proved"
        check()
        _proved.update(ids)
        return check
    return run


def finish(folder, *shared):
    """Every :::trick, every folded :::example and every embedded past question of the chapter has a proof, and no proof is left over.
    `shared`: other chapters whose lessons this file proves too, after some of them moved there; their own file checks that they are complete."""
    def needs(name):
        text = "".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(ROOT, "content/gate-notes/dbms", name, "*.md"))))
        found = set(re.findall(r'^:{3,}trick\{[^}\n]*#([a-z0-9-]+)', text, re.M)) | set(re.findall(r'^:{3,}pyq\{[^}\n]*\bid="([^"]+)"', text, re.M))
        return found | {m for line in re.findall(r'^:{3,}example\{([^\n]*view="row"[^\n]*)\}', text, re.M) for m in re.findall(r"#([a-z0-9-]+)", line)[:1]}
    text = "".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(ROOT, "content/gate-notes/dbms", folder, "*.md"))))
    tricks = set(re.findall(r'^:{3,}trick\{[^}\n]*#([a-z0-9-]+)', text, re.M))
    asked = set(re.findall(r'^:{3,}pyq\{[^}\n]*\bid="([^"]+)"', text, re.M))
    more = {m for line in re.findall(r'^:{3,}example\{([^\n]*view="row"[^\n]*)\}', text, re.M) for m in re.findall(r"#([a-z0-9-]+)", line)[:1]}
    need = tricks | asked | more
    assert not need - _proved, f"no proof yet: {sorted(need - _proved)}"
    used = need.union(*(needs(s) for s in shared))
    assert not _proved - used, f"proved but not used: {sorted(_proved - used)}"
    print(f"{len(tricks)} tricks and the tricks of {len(asked)} past questions proved, {len(more)} examples worked out")
