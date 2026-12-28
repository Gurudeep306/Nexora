"""Chapter 7, pipelining: every number of its lessons, their practice questions and the keys of its past questions."""
import glob
import importlib
import os

from _practice import all_answered
from _tricks import finish

for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "_pipelining_*.py"))):
    importlib.import_module(os.path.basename(f)[:-3])
all_answered("nx-coa-07-")
finish("07-pipelining")
