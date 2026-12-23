"""Chapter 9: the figure files, made from the numbers of the lessons.

    python3 content/gate-notes/_checks/dm/_figs09.py    # writes machines/dm-09-*.json

A number is written once, here. The figures work everything else out themselves.
"""
import json
import os

from dmlib import ROOT


def figs():
    f = {}

    def fig(name, view, title, hint=None, rest="last", **data):
        f[f"dm-09-{name}"] = {"kind": "discrete", "view": f"inclusion/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}

    # Lesson 1: inclusion and exclusion
    fig("groups", "groups", "Every region counted once", "The marks say how often a region has been counted so far.", tries=["20 15 12, 6 5 4, 2, 40", "18 12, 5, 30"])
    fig("two-groups", "groups", "Two groups", tries=["18 12, 5, 30"], names={"A": "Tea", "B": "Coffee"})
    fig("fill", "groups", "From the middle outwards", tries=["30 25 20, 10 8 7, 3, 60"], see="fill", names={"A": "C", "B": "Java", "C": "Python"})
    fig("exactly", "exactly", "Exactly two, at least two", "Red regions are counted wrongly at this step.", tries=["30 25 20, 10 8 7, 3"])
    fig("overlap", "overlap", "The smallest and the largest overlap", "One unit is one person out of ten.", sizes=[7, 6])
    fig("overlap-three", "overlap", "Three groups that must overlap", "One unit is one person out of ten.", sizes=[8, 7, 9])
    fig("strike", "strike", "Strike, then give back", "Grey numbers are struck.", tries=["30: 2 3 5", "24: 4 6", "36: 2 3"])
    fig("lcm", "floors", "Divisible by 4 or 6", tries=["100: 4 6", "100: 4 9"])
    fig("floors", "floors", "Divisible by 6, 10 or 15", tries=["1000: 6 10 15", "1000: 2 3 7"])
    fig("none", "floors", "Divisible by none", want="none", tries=["200: 3 5", "1000: 2 5 7"])
    fig("blocks", "blocks", "The same pattern again and again", tries=["200: 3 5", "100: 2 3 5"])
    fig("totient", "totient", "The share that stays multiplies", tries=["36", "30", "25"])
    fig("totient-prime", "totient", "One prime, taken twice", tries=["27", "13"])
    fig("mesh", "mesh", "Two sizes without a common factor", "Rows: remainder by the first number. Columns: remainder by the second.", tries=["3 5", "4 5"])
    fig("gcds", "gcds", "Sorted by gcd", tries=["12", "18", "7"])
    fig("onto", "onto", "Take off the functions that miss a letter", "Each word is one function: letter i is the output of input i.", size="3 3")
    fig("onto-two", "onto", "Two outputs", "Each word is one function: letter i is the output of input i.", size="4 2")
    fig("onto-sum", "ontoSum", "The signed sum", n=5, k=3)
    fig("stirling", "stirling", "Groups first, names later", n=5, k=4)
    fig("nobody", "nobody", "One closed place for each", "A cross is a closed place.", n=5)
    fig("fixed", "fixed", "Sorted by how many are in place", n=4)
    fig("word", "closedWord", "Equal letters first", tries=["LEVEL", "NOON", "ERROR"])
    fig("word-short", "closedWord", "Two equal letters in four places", tries=["DATA", "BOOK"])
    fig("count-task", "gaps", "Your turn: divisible by 6 or 8", rest=None, ask="How many numbers from 1 to 200 are divisible by 6 or 8?", clue="Both divide a number exactly when their lcm does.",
        gaps=[{"label": "By 6", "answer": 200 // 6, "hint": "Divide 200 by 6 and round down."}, {"label": "By 8", "answer": 200 // 8, "hint": "Divide 200 by 8 and round down."}, {"label": "By both", "answer": 200 // 24, "hint": "The lcm of 6 and 8 is 24, not 48."}, {"label": "By 6 or 8", "answer": 200 // 6 + 200 // 8 - 200 // 24, "hint": "Add the first two and subtract the third."}],
        right="Right: 33 + 25 − 8 = 50.", show={"view": "floors", "input": {"t": "200: 6 8"}})
    # Lesson 2: pigeonhole
    fig("fill-boxes", "fill", "One below the goal in every box", kinds=4, goal=3)
    fig("months", "fill", "Six kinds, two alike", kinds=6, goal=2)
    fig("short-stock", "unlucky", "Some kinds run out", tries=["blue 9, red 2, green 7", "red 4, blue 4"], goal=4, most=4)
    fig("one-kind", "unlucky", "One special kind", tries=["black 8, white 6, grey 4"], want="first", goal=2, most=5)
    fig("each-kind", "unlucky", "One of every kind", tries=["pens 5, books 8, keys 3"], want="every", goal=1, most=5)
    fig("pick-task", "avoid", "Your turn: no two add up to 11", rest=None, n=5, rule="sum")
    fig("runs", "runs", "Two equal remainders cut out a run", tries=["4 7 5 6 3", "3 8 2 9", "1 1 1 1 1 1"])
    fig("pairs-sum", "pairs", "Pairs that add up to 13", rule="sum", n=6, tries=["1 2 3 4 5 6 7", "12 3 5 9 4 2 8"])
    fig("pairs-next", "pairs", "Neighbours share no factor", rule="next", n=5, tries=["1 3 6 8 10 9", "2 4 6 8 10"])
    fig("pairs-divide", "pairs", "One divides another", rule="divide", n=5, tries=["6 7 8 9 10 4", "6 7 8 9 10"])
    fig("friends", "friends", "Two with equally many friends", "The number beside a person counts their friends.", tries=["ab bc cd bd", "ab bc cd de ea ac", "ab bc ac d"])
    # Lesson 3: sums
    fig("square", "square", "Odd numbers wrap round a square", "Each cell shows which odd number it came with.", n=5)
    fig("stairs", "stairs", "Two staircases make a rectangle", n=4)
    fig("ends", "ends", "First and last, again and again", tries=["5 8 11 14 17", "20 16 12 8"])
    fig("odd-even", "oddEven", "The even one is ahead by one", n=4)
    fig("turned", "turned", "Three turned copies", n=4)
    fig("cubes", "cubes", "Cubes fill a square")
    fig("telescope", "telescope", "The middle cancels", kind="near", n=5)
    fig("telescope-two", "telescope", "A partner two rows away", kind="two", n=5)
    fig("telescope-squares", "telescope", "Differences of squares", kind="squares", n=4)
    fig("telescope-factorials", "telescope", "Differences of factorials", kind="factorials", n=4)
    fig("telescope-product", "telescope", "A product that telescopes", kind="product", n=5)
    fig("triangle", "triangle", "Rows, then columns", kind="harmonic", n=4)
    fig("triangle-loop", "triangle", "Two loops, counted both ways", kind="count", n=4)
    fig("triangle-second", "triangle", "A sum of sums", kind="second", n=4)
    fig("triangle-powers", "triangle", "k · 2ᵏ by columns", kind="powers", n=4)
    fig("halves", "halves", "Groups that double", n=4)
    fig("sum-task", "gaps", "Your turn: 1 + 3 + 5 + … + 99", rest=None, ask="Work out 1 + 3 + 5 + … + 99, and then 2 + 4 + … + 100, without adding the numbers one by one.", clue="How many odd numbers are there up to 99?",
        gaps=[{"label": "Number of terms", "answer": 50, "hint": "The k-th odd number is 2k − 1, so 99 = 2k − 1."}, {"label": "Odd sum", "answer": 2500, "hint": "k odd numbers fill a square of side k."}, {"label": "Even sum", "answer": 2550, "hint": "Each even number is one more than the odd number before it."}],
        right="Right: 50² = 2500, and 50 pairs that differ by 1 give 2550.", show={"view": "square", "input": {"n": "5"}})
    return f


def write(files, prefix):
    folder = os.path.join(ROOT, "content/gate-notes/dm/machines")
    os.makedirs(folder, exist_ok=True)
    for name in os.listdir(folder):
        if name.startswith(prefix) and name[:-5] not in files:
            os.remove(os.path.join(folder, name))
    for name, spec in files.items():
        with open(os.path.join(folder, name + ".json"), "w", encoding="utf-8") as out:
            out.write(json.dumps(spec, ensure_ascii=False, indent=2) + "\n")
    print(f"{len(files)} figure files written")


if __name__ == "__main__":
    write(figs(), "dm-09-")
