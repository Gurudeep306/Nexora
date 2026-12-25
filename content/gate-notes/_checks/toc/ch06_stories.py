"""The real situations chapter 6 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch06_stories.py --write   # draw them again
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402

form = "S"
for want in ("[S]", "[[S]]", "[[[S]]]"):
    form = form.replace("S", "[S]")
    assert form == want
scene("toc-06-story-boxes", "A box in a box in a box",
      "Every box has a bottom, written [, and a lid, written ]. S stands for the place where something can still be put in. The only rule: S may become [ S ].",
      actors=[("b", "box", "Box"), ("g", "heart", "Gift")], cells=["", "", "", "S", "", "", ""],
      steps=[
          step("Use the rule once. A bottom and a lid appear together, and between them is room again.", "S → [ S ]", mark={"b": "accent"}, put={2: "[", 4: "]"}, at={2: "accent", 4: "accent"}),
          step("Use it on the S inside. The second box is inside the first, with its own bottom and its own lid.", "[ [ S ] ]", mark={"b": "accent"}, put={1: "[", 5: "]"}, at={1: "accent", 5: "accent"}),
          step("Once more. There is no limit to this, and nobody has to count. A lid never comes without its bottom.", "[ [ [ S ] ] ]", mark={"b": "accent"}, put={0: "[", 6: "]"}, at={0: "accent", 6: "accent"}),
          step("Put the gift in and stop: S disappears. Read the row: three bottoms, three lids, and the first bottom belongs to the last lid.", "Finished: [ [ [ ] ] ]", mark={"g": "success"}, put={3: ""}, at={0: "success", 1: "accent", 2: "warning", 4: "warning", 5: "accent", 6: "success"}),
          step("A finite automaton reads from left to right and would have to remember the number. The grammar builds from outside to inside, and the pairs come by themselves.", "Pairs are written together", mark={"b": "success", "g": "success"}, at={i: "success" for i in (0, 1, 2, 4, 5, 6)}),
      ])

assert (8 - 4) - 2 == 2 and 8 - (4 - 2) == 6
scene("toc-06-story-minus", "The same signs, two results",
      "Two people calculate 8 − 4 − 2. Nobody makes a mistake in the arithmetic.",
      actors=[("a", "user", "Asha"), ("p", "card", "8 − 4 − 2"), ("b", "user", "Ben")], cells=["8", "−", "4", "−", "2"],
      steps=[
          step("Asha takes the first minus first: 8 − 4 is 4.", "Asha: (8 − 4) − 2", mark={"a": "accent"}, at={0: "accent", 1: "accent", 2: "accent"}),
          step("Then 4 − 2 is 2.", "Asha: 2", mark={"a": "success"}, at={i: "accent" for i in range(5)}, names={"a": "Asha: 2"}),
          step("Ben takes the second minus first: 4 − 2 is 2.", "Ben: 8 − (4 − 2)", mark={"b": "warning"}, at={2: "warning", 3: "warning", 4: "warning"}),
          step("Then 8 − 2 is 6.", "Ben: 6", mark={"b": "danger"}, at={i: "warning" for i in range(5)}, names={"b": "Ben: 6"}),
          step("The row of signs is the same. The grouping differs, and so does the result. If a grammar allows both groupings, it is called ambiguous.", "One string, two trees", mark={"a": "success", "b": "danger", "p": "accent"}),
      ])

RULES = {"Dinner": [["Soup"], ["Soup", "Sauce"]], "Soup": [["water", "salt"]], "Sauce": [["Sauce", "salt"]], "Cake": [["flour", "salt"]]}
done = set()
while True:
    more = {v for v, rs in RULES.items() if any(all(x.islower() or x in done for x in r) for r in rs)} - done
    if not more:
        break
    done |= more
assert done == {"Dinner", "Soup", "Cake"}
left = {v: [r for r in RULES[v] if all(x.islower() or x in done for x in r)] for v in done}
reach, todo = set(), ["Dinner"]
while todo:
    v = todo.pop()
    if v not in reach:
        reach.add(v)
        todo += [x for r in left[v] for x in r if x in left]
assert reach == {"Dinner", "Soup"}
scene("toc-06-story-recipes", "Tidy up the recipe book",
      "Dinner is soup, or soup with sauce. Soup is water and salt. The sauce is “the sauce and salt”. The cake is flour and salt.",
      actors=[("d", "food", "Dinner"), ("s", "kitchen", "Soup"), ("x", "notebook", "Sauce"), ("c", "coffee", "Cake")],
      steps=[
          step("First question: can you ever finish it? Soup and cake need only things from the shelf. Yes.", "Can it finish?", mark={"s": "success", "c": "success"}),
          step("Dinner can be finished too, as it may be soup alone. The sauce needs the sauce, which needs the sauce. It never ends, so it goes, and so does “soup with sauce”.", "The sauce never ends", mark={"d": "success", "s": "success", "c": "success", "x": "danger"}),
          step("Second question: does anybody ask for it, starting from dinner? Dinner asks for soup. Nobody asks for cake.", "Does dinner lead to it?", mark={"d": "accent", "s": "accent", "c": "danger"}, hide=("x",)),
          step("Two recipes are left, and you can cook exactly the same dinners as before. Finish first, reach second.", "Same dinners, shorter book", mark={"d": "success", "s": "success"}, hide=("x", "c")),
      ])

G = {"S": ["AB", "SC"], "A": ["a"], "B": ["b"], "C": ["AB", "c"]}


def cell(w):
    if len(w) == 1:
        return {v for v, r in G.items() if w in r}
    return {v for v, r in G.items() for k in range(1, len(w)) for x in cell(w[:k]) for y in cell(w[k:]) if x + y in r}


assert [sorted(cell(w)) for w in ("a", "b", "c", "ab", "bc", "abc")] == [["A"], ["B"], ["C"], ["C", "S"], [], ["S"]]
scene("toc-06-story-cards", "Glue the neighbours",
      "Three cards: a, b, c. Their names are A, B and C. The rule book: A and B glued are called S, or C. S and C glued are called S.",
      actors=[("r", "book", "Rule book")], cells=["a: A", "b: B", "c: C"],
      steps=[
          step("Single cards first. Each has its name already.", "Pieces of length 1", at={i: "accent" for i in range(3)}),
          step("Now pairs of neighbours. a and b can be glued: A and B make S, and they also make C. Write down both names, you do not know yet which one is needed.", "ab is called S or C", mark={"r": "accent"}, at={0: "success", 1: "success"}),
          step("b and c: no rule for B and C. So the piece bc has no name.", "bc has no name", mark={"r": "danger"}, at={1: "danger", 2: "danger"}),
          step("The whole row can be cut in two ways. a and bc: bc has no name, so this fails.", "Cut a | bc: no", mark={"r": "danger"}, at={0: "accent", 1: "danger", 2: "danger"}),
          step("ab and c: ab may be called S, c is called C, and S with C makes S. The whole row is one piece with the name S. The grammar makes abc.", "Cut ab | c: yes, S", mark={"r": "success"}, at={i: "success" for i in range(3)}),
      ])
catalan = lambda n: 1 if n == 0 else sum(catalan(i) * catalan(n - 1 - i) for i in range(n))
assert [catalan(n) for n in range(1, 6)] == [1, 2, 5, 14, 42] and 2 + 3 * 4 == 14 and (2 + 3) * 4 == 20
print("chapter 6: the stories and their numbers hold")
