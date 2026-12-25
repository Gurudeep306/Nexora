"""The real situations chapter 4 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch04_stories.py --write   # draw them again
"""
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402

makes = lambda r, s: re.fullmatch(r, s) is not None
ORDER = "(t|c)b*"
assert all(makes(ORDER, s) for s in ("t", "c", "tb", "tbbb", "cbbb")) and not makes(ORDER, "bt") and not makes(ORDER, "")
assert "0010110010".count("1") == 4 and makes("(0|10*1)*", "0010110010")
assert all(makes("ab*c", s) for s in ("ac", "abc", "abbc"))
assert makes("0*10*", "010")

scene("toc-04-story-tea", "All orders on one line",
      "The rule of a tea stall: a tea or a coffee, then any number of biscuits. Write t, c and b. Which orders follow the rule?",
      actors=[("t", "coffee", "t: tea"), ("c", "coffee", "c: coffee"), ("b", "food", "b: biscuit")], cells=["", "", "", ""],
      steps=[
          step("The shortest order is one tea. The word “or” lets you choose between tea and coffee.", "or: t + c", mark={"t": "accent", "c": "accent"}, put={0: "t"}, at={0: "success"}),
          step("Now a biscuit after it. “Then” puts one thing behind the other.", "then: (t + c) b", mark={"t": "accent", "b": "accent"}, put={1: "b"}, at={0: "success", 1: "success"}),
          step("Three biscuits. You do not want a new line for every number, so the star says: again, as often as you like. Not at all is allowed too.", "again: (t + c) b*", mark={"t": "accent", "b": "accent"}, put={2: "b", 3: "b"}, at={i: "success" for i in range(4)}),
          step("A biscuit first, then tea? The recipe cannot make that. “Then” has a direction.", "bt is not made", mark={"b": "danger"}, put={0: "b", 1: "t", 2: "", 3: ""}, at={0: "danger", 1: "danger"}),
          step("One short line describes endlessly many orders and keeps out all others. That is a regular expression.", "or, then, again", mark={"t": "success", "c": "success", "b": "success"}, put={0: "c", 1: "b", 2: "b", 3: "b"}, at={i: "success" for i in range(4)}),
      ])

assert all(makes("(ab)*", s) for s in ("", "ab", "abab"))
scene("toc-04-story-track", "Machines that plug together",
      "Every piece of toy track has one plug in front and one behind. Build a track that makes the train read ab any number of times.",
      actors=[("tr", "train", "Train")], cells=["in", "a", "b", "out"],
      steps=[
          step("One piece for a, one for b. Each has one way in and one way out, and nothing else matters from outside.", "Two small pieces", at={1: "accent", 2: "accent"}),
          step("Plug the end of a to the start of b. The two pieces are now one longer piece, again with one way in and one way out.", "then: ab", t="reads ab", mark={"tr": "accent"}, at={1: "success", 2: "success"}),
          step("Lay a track from the end back to the start. The train may go round once more.", "again: a track back", t="reads ab, abab, ababab", mark={"tr": "accent"}, at={1: "success", 2: "success"}),
          step("And a track past the whole piece. Now the train may skip it and read nothing.", "or not at all: a track past", t="reads ε too", mark={"tr": "accent"}, at={0: "accent", 3: "accent"}),
          step("The result is one piece with one way in and one way out. So it can be plugged into the next, bigger track. No cleverness was needed.", "The machine for (ab)*", t="ε, ab, abab, …", mark={"tr": "success"}, at={i: "success" for i in range(4)}),
      ])

scene("toc-04-story-bus", "A bus stop is closed",
      "Buses go from Home to Market on road a, may circle the Market on road b, and go on to School on road c. The Market stop is about to close.",
      actors=[("h", "building", "Home"), ("m", "shop", "Market"), ("s", "book", "School")], cells=["a", "b", "b", "c"],
      steps=[
          step("The straight way from Home to School uses the roads a and c.", "a c", mark={"h": "accent", "s": "accent"}, at={0: "accent", 3: "accent"}, hide=()),
          step("A bus that circles the Market once uses b in between. One that circles twice uses b two times.", "a b c, a b b c", mark={"h": "accent", "m": "accent", "s": "accent"}, at={i: "accent" for i in range(4)}),
          step("Now the Market closes. All these ways must stay possible. So one direct line gets a sign that says: road a, then b any number of times, then c.", "One new line: a b* c", mark={"h": "success", "m": "muted", "s": "success"}, names={"m": "Closed"}, at={0: "success", 1: "success", 2: "success", 3: "success"}),
          step("Nobody lost a journey, and the map has one stop less. Do this with every stop between the first and the last. The sign on the last line is the answer.", "in, then loop*, then out", mark={"h": "success", "s": "success"}, hide=("m",), at={0: "success", 1: "warning", 2: "warning", 3: "success"}),
      ])

scene("toc-04-story-pen", "Who holds the pen?",
      "S and A write a message together. S may write 0 and go on, or write 1 and pass the pen to A. A may write 0 and go on, or stop.",
      actors=[("s", "user", "S"), ("p", "pen", "Pen at S"), ("a", "user", "A")], cells=["", "", "", ""],
      steps=[
          step("S writes 0 and keeps the pen. In the grammar: S → 0S.", "S → 0S", mark={"s": "accent", "p": "accent"}, put={0: "0"}, at={0: "accent"}),
          step("S writes 0 again. Nothing has changed: whoever comes in now sees only that S has the pen.", "S → 0S", mark={"s": "accent", "p": "accent"}, put={1: "0"}, at={1: "accent"}),
          step("S writes 1 and passes the pen. From now on A decides, and A has no rule with 1.", "S → 1A", mark={"a": "accent", "p": "accent"}, names={"p": "Pen at A"}, put={2: "1"}, at={2: "accent"}),
          step("A writes 0 and keeps the pen, and then A stops. The message is 0010: exactly one 1.", "A → 0A, then A → ε", mark={"a": "success", "p": "success"}, put={3: "0"}, at={i: "success" for i in range(4)}),
          step("Read it as a machine: who holds the pen is the state, what is written is the arrow. Rules that make a string and a machine that checks it are the same thing.", "Variable = state, rule = arrow", mark={"s": "success", "a": "success"}, at={i: "success" for i in range(4)}),
      ])
print("chapter 4: the stories and their numbers hold")
