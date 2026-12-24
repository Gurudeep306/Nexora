"""The real situations chapter 9 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch09_stories.py --write   # draw them again
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402

assert 47 + 85 == 132 and 7 + 5 == 12 and 4 + 8 + 1 == 13
assert int("1011", 2) == 11 and format(12, "b") == "1100"
scene("toc-09-story-sum", "What you really do when you add",
      "47 + 85 on paper. The cells show the two digits of each column and, later, the answer. Watch how little you need at each moment.",
      actors=[("h", "user", "You: start"), ("p", "pen", "Look, write, move")], cells=["", "4 8", "7 5"],
      steps=[
          step("Look at the column on the right: 7 and 5. You see nothing else at this moment.", "Look at one place", mark={"p": "accent"}, at={2: "accent"}),
          step("7 + 5 is 12. Write 2 there. In your head you keep one thing only: carry 1.", "Write 2, keep “carry 1”", mark={"h": "accent", "p": "accent"}, names={"h": "You: carry 1"}, put={2: "2"}, at={2: "success"}),
          step("Move one place to the left. Look: 4 and 8.", "Move left", mark={"p": "accent"}, at={1: "accent", 2: "success"}),
          step("4 + 8 and the carry is 13. Write 3, keep the 1.", "Write 3, keep “carry 1”", mark={"h": "accent", "p": "accent"}, put={1: "3"}, at={1: "success", 2: "success"}),
          step("Move left. The place is empty, but there is still a carry. Write 1 and stop: 132.", "Write 1, stop", mark={"h": "success", "p": "success"}, names={"h": "You: done"}, put={0: "1"}, at={i: "success" for i in range(3)}),
          step("Look at one place, write, move, remember a little. A machine that does just this is a Turing machine. What you keep in your head is its state.", "Head, tape, state", mark={"h": "success", "p": "success"}),
      ])

scene("toc-09-story-sheets", "Three sheets on one roll",
      "You work with three sheets, A, B and C. Now you get one long roll of paper instead. Can you still do the same work?",
      actors=[("m", "file", "Three sheets"), ("r", "list", "One roll")], cells=["A", "B", "C"],
      steps=[
          step("On three sheets you look at three places at once. That is one step.", "1 step", mark={"m": "accent"}, at={i: "accent" for i in range(3)}),
          step("On the roll you rule three lines, one for each sheet, and put a dot where you are in each.", "Three lines, three dots", mark={"r": "accent"}, put={0: "A •", 1: "B •", 2: "C •"}),
          step("Now you walk along the roll and look for the first dot, then the second, then the third.", "Walk and collect", mark={"r": "accent"}, at={0: "accent"}),
          step("You know the three signs. Walk back, change them, and move the dots. That was one step of the old work.", "Many steps for one", mark={"r": "warning"}, at={i: "warning" for i in range(3)}),
          step("It takes longer. But every step can be done, and at the end the same answer stands there. More paper gives speed, not new answers.", "Slower, same answers", mark={"m": "success", "r": "success"}, at={i: "success" for i in range(3)}),
      ])

scene("toc-09-story-beach", "Looking for a key on an endless beach",
      "You walk along and look at one piece of beach after the other. Is the key here somewhere?",
      actors=[("y", "user", "You"), ("k", "key", "Key: ?")], cells=["1", "2", "3", "4", "…"],
      steps=[
          step("Piece 1, nothing. Piece 2, nothing. So far you know nothing at all.", "Not yet", mark={"y": "accent"}, at={0: "muted", 1: "muted"}),
          step("Piece 3: there it is. You stop, and you are quite sure. A yes needs only a finite time.", "Found: yes", mark={"y": "success", "k": "success"}, names={"k": "Key: yes"}, at={0: "muted", 1: "muted", 2: "success"}),
          step("Now suppose the key was never here. You search piece 3, piece 4, and on and on.", "Still nothing", mark={"y": "warning"}, names={"k": "Key: ?"}, at={0: "muted", 1: "muted", 2: "muted", 3: "muted"}),
          step("When may you say no? After no piece, because the next one could have it. This is a recognisable question: only the yes comes.", "No is never certain", mark={"y": "danger", "k": "danger"}, at={4: "danger"}),
          step("If the beach has an end, you look at all of it. Then you have a yes or a no in every case. That is decidable.", "With an end: decidable", mark={"y": "success", "k": "success"}, names={"k": "Key: yes or no"}, put={4: "end"}, at={i: "success" for i in range(5)}),
      ])

scene("toc-09-story-ladder", "How much must you remember?",
      "Five jobs, each a little harder than the one before. Look at the memory each one needs.",
      actors=[("j", "list", "The job"), ("m", "memory", "The memory")], cells=[],
      steps=[
          step("Is the number of coins even? You keep one word in mind: even or odd. A finite automaton does it.", "Regular: a few states", mark={"m": "success"}, names={"j": "Even number?", "m": "One word"}),
          step("Are the brackets closed rightly? You need a pile, because the one opened last is closed first.", "Context-free: a pile", mark={"m": "accent"}, names={"j": "Brackets right?", "m": "A pile"}),
          step("Is the second half a copy of the first? You go back and forth and mark letters. The paper of the input is enough.", "Context-sensitive: the input’s paper", mark={"m": "accent"}, names={"j": "Is it a copy?", "m": "Same paper"}),
          step("Some jobs need far more paper than the question takes, but they always come to an end.", "Recursive: always an answer", mark={"m": "warning"}, names={"j": "Harder, but it ends", "m": "Much paper"}),
          step("Does this program ever stop? Run it and wait. A yes comes if it is true. A no may never come.", "RE: only the yes", mark={"m": "danger", "j": "danger"}, names={"j": "Does it stop?", "m": "No limit"}),
      ])
print("chapter 9: the stories and their numbers hold")
