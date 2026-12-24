"""The real situations chapter 11 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch11_stories.py --write   # draw them again
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402

scene("toc-11-story-journey", "The whole subject in one minute",
      "One question runs through all eleven chapters: how much must a machine remember to answer? The cells show the memory it has.",
      actors=[("m", "cpu", "The machine"), ("q", "list", "It can check")], cells=["states", "", "", ""],
      steps=[
          step("Chapters 1 to 4: a machine with a few states. It reads once and keeps one of finitely many facts. Regular expressions describe the same languages.", "Finite automata", mark={"m": "accent", "q": "success"}, names={"m": "Finite automaton", "q": "ends with 01"}, at={0: "accent"}),
          step("Chapter 5: where it ends. It cannot count without a limit, so equal numbers of a’s and b’s are too much.", "No endless counting", mark={"m": "danger", "q": "danger"}, names={"q": "aⁿbⁿ"}, at={0: "danger"}),
          step("Chapters 6 and 7: give it a pile. Now it can close what it opened. Grammars describe the same languages.", "Add a stack", mark={"m": "accent", "q": "success"}, names={"m": "Pushdown automaton", "q": "aⁿbⁿ, brackets"}, put={1: "a stack"}, at={0: "accent", 1: "accent"}),
          step("Chapter 8: where that ends. What the pile has given out is gone, so three equal counts are too much.", "One stack is used up", mark={"m": "danger", "q": "danger"}, names={"q": "aⁿbⁿcⁿ"}, at={1: "danger"}),
          step("Chapter 9: a tape that may be read and written anywhere. Now everything a computer can do is possible.", "A tape instead", mark={"m": "accent", "q": "success"}, names={"m": "Turing machine", "q": "every algorithm"}, put={1: "a tape"}, at={0: "accent", 1: "accent"}),
          step("Chapter 10: even here there is an end. No machine can say for every program whether it will stop.", "And still a limit", mark={"m": "danger", "q": "danger"}, names={"q": "Will it stop?"}, at={0: "danger", 1: "danger"}),
      ])

ds = lambda n: sum(map(int, str(n)))
assert all((n % 3 == 0) == (ds(n) % 3 == 0) for n in range(1, 5000))
assert ds(16) == 7 and 16 % 7 != 0 and ds(471) == 12 and 471 % 3 == 0 and ds(14) == 5 and 14 % 7 == 0
scene("toc-11-story-shortcut", "A trick and its condition",
      "Is 471 divisible by 3? There is a short way: add up the digits.",
      actors=[("t", "key", "Trick: digit sum"), ("q", "door", "By 3?")], cells=["4", "7", "1"],
      steps=[
          step("4 + 7 + 1 is 12, and 12 is divisible by 3. So 471 is too. No long division needed.", "12: yes", mark={"t": "success", "q": "success"}, at={i: "success" for i in range(3)}),
          step("Why does it work? 10 leaves the rest 1 when you divide it by 3, and so do 100 and 1000. So each digit counts just once.", "The reason", mark={"t": "accent"}, at={i: "accent" for i in range(3)}),
          step("Now one word changes: is 16 divisible by 7? The digit sum is 7. The trick says yes. But 16 is not divisible by 7.", "One word changed", mark={"t": "danger", "q": "danger"}, names={"q": "By 7?"}, put={0: "1", 1: "6", 2: ""}, at={0: "danger", 1: "danger"}),
          step("The reason is missing: 10 leaves the rest 3 when divided by 7, not 1. Whoever knows the reason would not have used the trick.", "No reason, no trick", mark={"t": "warning", "q": "accent"}),
      ])
assert 10 % 3 == 1 and 100 % 3 == 1 and 1000 % 3 == 1 and 10 % 7 == 3
print("chapter 11: the stories and their numbers hold")
