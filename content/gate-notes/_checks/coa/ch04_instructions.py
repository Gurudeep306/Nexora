"""Chapter 4, "Instructions": every number of its lessons, practice questions and past questions, one module for each lesson."""
import glob
import importlib
import os

import _figs04
from _formulas import ledger
from _practice import all_answered
from _tricks import finish

for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "_ch04_*.py"))):
    importlib.import_module(os.path.basename(f)[:-3])
all_answered("nx-coa-04-")
_figs04.check()
ledger("04", "04-instructions")
finish("04-instructions")
