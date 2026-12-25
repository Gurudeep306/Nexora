"""The real situations chapter 2 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch02_stories.py --write   # draw them again
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402

assert 1001 % 2 == 1
scene("toc-02-story-light", "A light that cannot count",
      "One button, one light. Each press changes it. The row below shows the presses, and the light has no idea how long that row is.",
      actors=[("h", "hand", "Button"), ("l", "power", "Light: off")], links=[("h", "l")], cells=["press"] * 4,
      steps=[
          step("Before anyone presses, the light is off. Zero presses.", "Off", t="0 presses: even"),
          step("The first press turns it on.", "On", t="1 press: odd", mark={"h": "accent", "l": "warning"}, names={"l": "Light: on"}, at={0: "accent"}),
          step("The second press turns it off. It is now exactly as it was in the morning. Two presses or none, the light cannot tell.", "Off again", t="2 presses: even", mark={"h": "accent"}, names={"l": "Light: off"}, at={0: "accent", 1: "accent"}),
          step("Third press: on. The light never stored a number. It holds one fact, even or odd, and that fact is enough for the next press.", "One fact, not a number", t="3 presses: odd", mark={"h": "accent", "l": "warning"}, names={"l": "Light: on"}, at={i: "accent" for i in range(3)}),
          step("So after 1,001 presses? 1,001 is odd, and the light is on. A machine with two states has answered a question about any number of presses.", "Two states answer for any length", t="1,001 presses: odd", mark={"l": "success"}, at={i: "accent" for i in range(4)}),
      ])

CODE, KEYS = "1212", "1211212"


def good(s):
    """The longest end of s that is a start of the code."""
    return next(CODE[:k] for k in range(len(CODE), -1, -1) if s.endswith(CODE[:k]))


def forgetful(keys):
    """The wrong lock: after a wrong key it starts from nothing and throws the key away."""
    m = 0
    for k in keys:
        m = m + 1 if m < 4 and CODE[m] == k else 0
    return m == 4


assert good(KEYS) == CODE and not forgetful(KEYS) and good("1211") == "1" and good("121121") == "121"
ALL = {i: "success" for i in range(3, 7)}
scene("toc-02-story-lock", "The lock that forgot too much",
      "The code is 1212. The door must open whenever the last four keys were 1212, even after a mistake. Two makers built a lock.",
      actors=[("a", "lock", "Lock A"), ("p", "user", "At the door"), ("b", "lock", "Lock B")], cells=["1", "2", "1", "", "", "", ""],
      steps=[
          step("The first three keys are right. Both locks remember that 121 has matched and wait for a 2.", "Both have 121", mark={"a": "accent", "b": "accent"}, at={i: "accent" for i in range(3)}),
          step("Now a mistake: 1 instead of 2. Lock A says “wrong” and forgets everything. Lock B asks: is the end of what I have read a start of the code? Yes, this 1 is.", "A has nothing, B still has 1", put={3: "1"}, mark={"a": "danger", "b": "accent"}, at={3: "accent"}),
          step("The next keys are 2 and 1. Lock B now has 121. Lock A ignored the 2, because it was waiting for a 1, and has only 1.", "A has 1, B has 121", put={4: "2", 5: "1"}, mark={"a": "danger", "b": "accent"}, at={3: "accent", 4: "accent", 5: "accent"}),
          step("The last key is 2. The last four keys were 1212, so the door must open. Lock B opens. Lock A stays shut.", "Only lock B is right", put={6: "2"}, mark={"a": "danger", "b": "success"}, names={"b": "Open"}, at=ALL),
          step("A good machine keeps the least it needs, and never less. After a mistake that is the longest end that can still become the code.", "Keep the longest useful end", mark={"b": "success"}, at=ALL),
      ])
assert not any(3 * a + 5 * b in (4, 7) for a in range(9) for b in range(9))
assert all(any(3 * a + 5 * b == n for a in range(20) for b in range(20)) for n in range(8, 50))
assert 2 ** 4 * 2 ** 2 == 64
print("chapter 2: the stories and their numbers hold")
