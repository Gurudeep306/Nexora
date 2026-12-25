"""The real situations chapter 3 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch03_stories.py --write   # draw them again
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402


def sets(delta, start, word):
    """The live sets of an NFA; ε-arrows are written ''."""
    def close(s):
        s, todo = set(s), list(s)
        while todo:
            for t in delta.get((todo.pop(), ""), ""):
                if t not in s:
                    s.add(t)
                    todo.append(t)
        return s
    out = [close(start)]
    for c in word:
        out.append(close({t for q in out[-1] for t in delta.get((q, c), "")}))
    return ["".join(sorted(s)) for s in out]


ENDS01 = {("p", "0"): "pq", ("p", "1"): "p", ("q", "1"): "r"}
assert sets(ENDS01, "p", "1001") == ["p", "p", "pq", "pq", "pr"]
assert sets(ENDS01, "p", "01101") == ["p", "pq", "pr", "p", "pq", "pr"]
ABA = {("p", "a"): "pq", ("p", "b"): "p", ("q", "b"): "r", ("r", "a"): "s"}
seen, todo = set(), ["p"]
while todo:
    s = todo.pop()
    if s not in seen:
        seen.add(s)
        todo += [sets(ABA, s, c)[1] for c in "ab"]
assert len(seen) == 4 and sets(ABA, "p", "ab")[1:] == ["pq", "pr"]
assert sets({("p", "a"): "p", ("p", ""): "q", ("q", "b"): "q", ("q", ""): "r", ("r", "a"): "r"}, "p", "ba") == ["pqr", "qr", "r"]
assert 2 ** 30 > 1_000_000_000

scene("toc-03-story-corner", "Three friends and one station",
      "The road is a row of corners. The description says: at some corner turn left, and at the next one turn right. Nobody knows which corner is meant.",
      actors=[("a", "user", "Asha"), ("b", "user", "Ben"), ("c", "user", "Chitra"), ("s", "train", "Station")], cells=["corner 1", "corner 2", "corner 3"],
      steps=[
          step("At corner 1 Asha turns left. She bets that this is the corner in the description. Ben and Chitra walk on.", "Asha bets on corner 1", mark={"a": "accent"}, at={0: "accent"}),
          step("For Asha the next corner has no road to the right. Her bet was wrong, and her search is over. That is no problem for the others.", "Asha is stuck", mark={"a": "danger", "b": "accent"}, at={0: "danger", 1: "accent"}),
          step("At corner 2 Ben turned left, and at the next one he can turn right. He sees the station.", "Ben arrives", mark={"a": "danger", "b": "success", "s": "success"}, at={0: "danger", 1: "success"}),
          step("Chitra still waits for a corner of her own. It does not matter any more. One arrival is enough for a yes.", "One success is enough", mark={"a": "danger", "b": "success", "s": "success"}, at={0: "danger", 1: "success", 2: "muted"}),
          step("For a no it is different: all of them must have failed. This is how an NFA answers, and nobody has to be a good guesser. All tries are made.", "No means: everybody failed", mark={"s": "accent"}),
      ])

ROOMS = {("Hall", ""): ["Garden"], ("Hall", "t"): ["Gallery"], ("Gallery", ""): ["Café"]}


def rooms(word):
    def close(s):
        s = set(s)
        while True:
            more = {t for q in s for t in ROOMS.get((q, ""), [])} - s
            if not more:
                return s
            s |= more
    live = close({"Hall"})
    for c in word:
        live = close({t for q in live for t in ROOMS.get((q, c), [])})
    return live


assert rooms("") == {"Hall", "Garden"} and rooms("t") == {"Gallery", "Café"}
scene("toc-03-story-museum", "Open doors and ticket doors",
      "From the hall an open door leads to the garden, and a ticket door to the gallery. From the gallery an open door leads to the café. Where can a visitor be?",
      actors=[("h", "building", "Hall"), ("g", "map", "Garden"), ("y", "photo", "Gallery"), ("c", "coffee", "Café")],
      steps=[
          step("The visitor has just come in and has used no ticket. They are in the hall, or have already walked through the open door into the garden.", "Before any ticket: two rooms", t="0 tickets", mark={"h": "accent", "g": "accent"}),
          step("Now one ticket is used. Only the hall has a ticket door, so the visitor went from the hall to the gallery. From the garden no ticket door leads on.", "The ticket leads to the gallery", t="1 ticket", mark={"y": "accent"}),
          step("But the gallery has an open door too. So they may already sit in the café. Whoever forgets this door gives the wrong answer.", "Gallery or café", t="1 ticket, then open doors", mark={"y": "accent", "c": "accent"}),
          step("So look at the open doors at the beginning and again after every ticket: close, move, close.", "Close, move, close", mark={"h": "success", "g": "success", "y": "success", "c": "success"}),
      ])

scene("toc-03-story-pins", "One map instead of three friends",
      "Friends search a town with three places, and one person at home keeps a map. A pin stands wherever somebody is. Two friends in one place need one pin.",
      actors=[("home", "map", "Map at home")], cells=["p", "q", "r"],
      steps=[
          step("At the start all of them are at p. One pin.", "Map 1: only p", at={0: "accent"}),
          step("Signal 0 comes. Someone stays at p, someone steps to q. Now two pins stand on the map.", "Map 2: p and q", t="0", at={0: "accent", 1: "accent"}),
          step("Signal 1. The one at p stays, the one at q goes on to r.", "Map 3: p and r", t="0 1", at={0: "accent", 2: "accent"}),
          step("Signal 1 again. From r no road leads on, so this friend is out. The map looks as it did at the start.", "Map 1 again", t="0 1 1", at={0: "accent"}),
          step("With three places there are only 8 different maps, the empty one included. So the maps must repeat. Give each map a number, and one person can run everything.", "Each map is one state", t="2 · 2 · 2 = 8 possible maps", mark={"home": "success"}, at={i: "success" for i in range(3)}),
      ])

W = "ab7K"
digit, cap = [any(c.isdigit() for c in W[:i]) for i in range(5)], [any(c.isupper() for c in W[:i]) for i in range(5)]
assert digit == [False, False, False, True, True] and cap == [False] * 4 + [True]
scene("toc-03-story-password", "Two people check one password",
      "The rule: at least one digit and at least one capital letter. One person looks only for digits, the other only for capitals. The password arrives letter by letter.",
      actors=[("d", "user", "Digit? no"), ("c", "user", "Capital? no")], cells="ab7K",
      steps=[
          step("Before the first letter both say no. As a pair: (no, no).", "(no, no)"),
          step("a and b are read. Neither person has found anything, so the pair stays the same.", "(no, no)", at={0: "accent", 1: "accent"}),
          step("The 7 comes. The first person has a digit now. The second has read the 7 too, but it does not matter for the second question.", "(yes, no)", mark={"d": "success"}, names={"d": "Digit? yes"}, at={2: "accent"}),
          step("The K comes. Now both say yes, and the password is accepted.", "(yes, yes)", mark={"d": "success", "c": "success"}, names={"c": "Capital? yes"}, at={3: "accent"}),
          step("The pair is all you have to remember, and it has only four values. So one machine with at most four states can do the work of both.", "The pair is the state: 2 · 2 = 4", mark={"d": "accent", "c": "accent"}),
      ])

need = {"5 and 5": 5, "one 10": 0}
assert 15 - (5 + 5) == 15 - 10 == 5
scene("toc-03-story-coins", "Two states, one future",
      "A drink costs 15 rupees. The machine takes coins of 5 and 10. Its designer drew one state for “5 and 5” and another one for “one 10”.",
      actors=[("x", "card", "Paid 5 + 5"), ("m", "coffee", "Drink: 15"), ("y", "card", "Paid 10")],
      steps=[
          step("One customer has put in two coins of 5, the other one coin of 10. Two different stories, and the drawing has two states for them.", "Two different pasts", t="10 rupees here, 10 rupees there", mark={"x": "accent", "y": "accent"}),
          step("Neither gets a drink yet. For now both states give the same answer.", "Right now: both no", mark={"x": "danger", "y": "danger"}),
          step("Both put in a 5. Both get a drink.", "After 5: both yes", t="10 + 5 = 15", mark={"x": "success", "y": "success", "m": "success"}),
          step("Or both put in a 10. Both get a drink and 5 back. Try any row of coins you like, the machine always does the same for both.", "Never a difference", t="10 + 10 = 20", mark={"x": "success", "y": "success", "m": "success"}),
          step("So the two states are one. What it must remember is only “10 rupees are paid”, and not how they came. The past is over, the future decides.", "Same future: one state", t="Remember 10, nothing else", mark={"x": "accent", "y": "accent"}, names={"x": "Paid 10", "y": "Paid 10"}),
      ])

scene("toc-03-story-fridge", "A lamp and a click",
      "A fridge has two states, open and closed. It speaks to you in two ways: with a lamp and with a click.",
      actors=[("f", "doorclosed", "Closed"), ("l", "power", "Lamp off"), ("k", "speaker", "Silent")],
      steps=[
          step("The door is closed. The lamp is off, for as long as this state lasts.", "State: closed"),
          step("You open the door. The state changes, and the lamp is on now. It stays on for a second or an hour, as long as the door is open.", "The lamp belongs to the state", mark={"l": "warning", "f": "accent"}, names={"f": "Open", "l": "Lamp on"}),
          step("You close it. At this moment it clicks, once. The click belongs to neither state. It belongs to the change from open to closed.", "The click belongs to the change", mark={"k": "accent"}, names={"f": "Closed", "l": "Lamp off", "k": "Click!"}),
          step("Output that belongs to a state: a Moore machine. Output that belongs to a change: a Mealy machine. More is not behind the two names.", "Moore: lamp. Mealy: click", mark={"l": "success", "k": "success"}, names={"l": "Moore", "k": "Mealy"}),
      ])
print("chapter 3: the stories and their numbers hold")
