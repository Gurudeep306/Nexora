"""The real situations chapter 10 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch10_stories.py --write   # draw them again
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402

rows = ["101", "001", "111"]
diag = "".join(rows[i][i] for i in range(3))
flip = "".join("10"[int(c)] for c in diag)
assert diag == "101" and flip == "010" and all(flip[i] != rows[i][i] for i in range(3))

scene("toc-10-story-hotel", "A hotel with endless rooms",
      "The rooms are numbered 1, 2, 3 and so on, without end. Every room is taken. Can the hotel still take somebody?",
      actors=[("h", "building", "Hotel: full"), ("g", "user", "A new guest")], cells=["A", "B", "C", "D", "…"],
      steps=[
          step("All rooms are taken. In a normal hotel that is the end of it.", "Full", mark={"h": "warning"}, at={i: "accent" for i in range(4)}),
          step("The host asks everybody to move one room up. A goes to room 2, B to room 3, and so on. There is no last guest who has no room.", "Everybody moves up", mark={"h": "accent"}, put={0: "", 1: "A", 2: "B", 3: "C"}, at={0: "success"}),
          step("Room 1 is free. The new guest goes in. So one more always fits, and in the same way a thousand.", "Room 1 is free", mark={"h": "success", "g": "success"}, put={0: "new"}, at={0: "success"}),
          step("All programs fit in as well. Each is a text with an end. Sort them by length, and equally long ones by the alphabet, and give each a room.", "All programs fit", mark={"h": "success", "g": "success"}, names={"g": "All programs"}, put={0: "P1", 1: "P2", 2: "P3", 3: "P4"}, at={i: "success" for i in range(4)}),
          step("Now all languages come. Whatever list the host makes, one can be built that differs from room 1 in its first answer, from room 2 in its second, and so on. It has no room.", "One is always left out", mark={"h": "danger", "g": "danger"}, names={"g": "All languages"}, put={0: "L1", 1: "L2", 2: "L3", 3: "L4"}, at={i: "danger" for i in range(4)}),
          step("Programs fit, languages do not. So there are languages without a program.", "More languages than programs", mark={"h": "accent", "g": "warning"}, names={"g": "Some have no program"}),
      ])

for says_halts in (True, False):
    does_halt = not says_halts
    assert does_halt != says_halts
scene("toc-10-story-oracle", "Ask about yourself, do the opposite",
      "Somebody sells a perfect tool. It reads any program and says whether it will stop. Let us believe it for a moment.",
      actors=[("t", "shield", "The perfect tool"), ("d", "terminal", "Program D")], cells=[],
      steps=[
          step("You write a program D. First it asks the tool about D itself: will D stop?", "D asks: will D stop?", mark={"d": "accent", "t": "accent"}),
          step("Suppose the tool says: D stops. Then D goes into an endless loop. The tool was wrong.", "“Stops”, so D loops", mark={"t": "danger", "d": "warning"}, names={"t": "Says: stops", "d": "D loops"}),
          step("Suppose the tool says: D loops. Then D stops at once. The tool was wrong again.", "“Loops”, so D stops", mark={"t": "danger", "d": "warning"}, names={"t": "Says: loops", "d": "D stops"}),
          step("There is no third answer. Whatever it says about D is wrong, so it is not perfect.", "Both answers are wrong", mark={"t": "danger"}, names={"t": "Not perfect", "d": "Program D"}),
          step("We used nothing about how the tool works. So this holds for every tool, also for those that nobody has built yet.", "No such tool can exist", mark={"t": "danger", "d": "success"}, names={"t": "Cannot exist"}),
      ])

assert 64 - 60 == 4
scene("toc-10-story-scales", "Turn one question into another",
      "How heavy is the cat? It will not stay on the scales. But you will.",
      actors=[("q", "heart", "Cat: ?"), ("s", "gear", "The scales")], cells=["", ""],
      steps=[
          step("The scales can answer one question: how heavy is a person who stands still?", "What we can answer", mark={"s": "accent"}),
          step("So change the question. Take the cat in your arms: 64 kg. Without the cat: 60 kg.", "Change the question", mark={"s": "accent", "q": "accent"}, put={0: "64", 1: "60"}, at={0: "accent", 1: "accent"}),
          step("The difference is the answer to the first question: 4 kg. The cat question was reduced to the scales.", "Cat ≤ scales", mark={"q": "success", "s": "success"}, names={"q": "Cat: 4 kg"}, at={0: "success", 1: "success"}),
          step("Now read it backwards. Suppose you knew that nobody can ever find out how heavy the cat is.", "And if it were impossible?", mark={"q": "danger"}, names={"q": "Cat: impossible"}, put={0: "", 1: ""}),
          step("Then such scales could not exist, or they would give the answer. The impossible passes from the left side to the right side.", "Then no such scales", mark={"q": "danger", "s": "danger"}, names={"s": "Impossible too"}),
      ])

scene("toc-10-story-device", "What it is, and what it does",
      "A device takes a word, and a lamp goes on if it says yes. You may open it and look at the wiring.",
      actors=[("y", "user", "You"), ("d", "cpu", "The device")], cells=[],
      steps=[
          step("How many parts does it have? Open it and count. That is about the device itself, and it always ends.", "Count the parts: easy", mark={"y": "success", "d": "accent"}, names={"d": "5 parts"}),
          step("Does the lamp go on for 101 within 50 steps? Put 101 in, count to 50, and look. That ends too.", "A step limit: easy", mark={"y": "success", "d": "accent"}, names={"d": "50 steps, then look"}),
          step("Does it ever say yes to 101? Put it in and wait. If the lamp goes on, you know. If not, you wait and wait.", "Yes can be seen", mark={"y": "warning", "d": "accent"}, names={"d": "101: …"}),
          step("Does it never say yes to anything? You would have to wait for the end of all words. No moment comes at which you know.", "Never can’t be seen", mark={"y": "danger", "d": "danger"}, names={"d": "All words: …"}),
          step("The first two are about the device or a limit. The last two are about what it does, and no method answers them for all devices. That is Rice’s theorem.", "Is it about what it does?", mark={"y": "accent", "d": "warning"}, names={"d": "The device"}),
      ])

scene("toc-10-story-ask", "One question, three to ask about",
      "The question is always the same: will you ever say yes to something?",
      actors=[("a", "door", "Finite automaton"), ("g", "notebook", "Grammar"), ("t", "terminal", "Turing machine")], cells=[],
      steps=[
          step("The automaton is a small map. Is there a way from the start to an accepting state? Look at each state once, and you know.", "Search the map", mark={"a": "success"}),
          step("The grammar makes endless strings, but it has few variables. Mark those that can end in letters. If S gets a mark, there is a string.", "Mark the variables", mark={"a": "success", "g": "success"}),
          step("The Turing machine: run it on all words in turns. If it says yes once, you know. If it stays silent, you never know.", "Only wait", mark={"a": "success", "g": "success", "t": "danger"}),
          step("The same question: decidable, decidable, undecidable. So name the machine first, then the question.", "First the machine", mark={"a": "success", "g": "success", "t": "danger"}),
          step("Ask another one: do you say yes to everything? For the grammar the answer now changes, too. That is what the table is for.", "“Yes to everything?”", mark={"a": "success", "g": "danger", "t": "danger"}),
      ])

T = {1: ("ab", "a"), 2: ("b", "bb")}
assert "".join(T[i][0] for i in (1, 2)) == "".join(T[i][1] for i in (1, 2)) == "abb"
scene("toc-10-story-tiles", "Make both lines read the same",
      "Tile 1 has ab on top and a below. Tile 2 has b on top and bb below. You may use each as often as you like.",
      actors=[("u", "card", "Top:"), ("l", "card", "Below:")], cells=["1: ab / a", "2: b / bb"],
      steps=[
          step("Lay tile 1. The top says ab, the lower line only a. The top is ahead by b.", "Top is ahead by b", mark={"u": "accent", "l": "warning"}, names={"u": "Top: ab", "l": "Below: a"}, at={0: "accent"}),
          step("The next tile must bring a b below. Tile 1 has a below, so it does not fit. Tile 2 begins with b. It fits.", "Below needs b", mark={"l": "warning"}, at={0: "danger", 1: "success"}),
          step("Lay tile 2. The top gets b, the lower line gets bb. Both say abb.", "A match: 1, 2", mark={"u": "success", "l": "success"}, names={"u": "Top: abb", "l": "Below: abb"}, at={1: "success"}),
          step("Here it took two tiles. With other sets one line stays ahead, longer and longer, and you never know whether the next tile will bring them together.", "When do you stop?", mark={"u": "danger", "l": "warning"}, names={"u": "Top: …", "l": "Below: …"}),
      ])

# tiles 1 and 2 again: 17 odd <-> 18 even
assert all((n % 2 == 1) == ((n + 1) % 2 == 0) for n in range(100))
print("chapter 10: the stories and their numbers hold")
