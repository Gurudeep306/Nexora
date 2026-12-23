"""Chapter 8: every worked example, every trick and every past question's key and trick, and the figure files are current."""
import _examples08  # noqa: F401
import _pyqs08  # noqa: F401
from _figs08 import FIGS, stale
from _lib08 import FOLDER, lessons
from _tricks import finish

assert not stale(), f"run _figs08.py: {stale()}"
unused = [n for n in FIGS if f'spec="{n}"' not in lessons()]
assert not unused, f"drawn but shown nowhere: {unused}"
finish(FOLDER)
