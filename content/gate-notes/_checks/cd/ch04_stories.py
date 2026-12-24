"""The everyday situations Chapter 4 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch04_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402


def doors():
    s = Story("cd-story-doors", "One look at the ticket",
              "A traveller with ticket 12 stands before three doors. Behind each door is a long corridor that leads to some trains.", 320, 380)
    s.icon("me", "user", (80, 70), (50, 50), "Traveller")
    s.icon("tk", "ticket", (180, 70), (130, 50), "Ticket 12")
    s.row(170, 165, ("d1", "door", "Door A"), ("d2", "door", "Door B"), ("d3", "door", "Door C"))
    s.row(240, 255, ("l1", None, "?"), ("l2", None, "?"), ("l3", None, "?"), h=40)
    s.say(300, 340)
    s.step("No sign says where a door leads. The traveller could walk down the first corridor and look.",
           me="accent", d1="warning", say="Which door?")
    s.step("The wrong corridor: back again, then the next one. Every traveller would do the same walk again.",
           d1="danger", d2="danger", say="Trying doors costs time")
    s.step("So once, before anyone arrives, somebody walks through all corridors and writes above each door which trains it leads to.",
           me="ink", d1="ink", d2="ink", l1={"label": "10, 11"}, l2={"label": "12, 16"}, l3={"label": "20"}, say="Search once, write a list")
    s.step("Now one look is enough: 12 stands on the second list.",
           me="accent", tk="accent", d2="accent", l2="accent", say="12: door B")
    s.step("A parser does the same. The ticket is the next token, a door is a rule, and the list above it is called FIRST.",
           tk={"label": "Next token"}, d1={"label": "Rule 1"}, d2={"label": "Rule 2"}, d3={"label": "Rule 3"}, l1="info", l3="info", say="The lists are the FIRST sets")
    s.save()


def timetable():
    s = Story("cd-story-timetable", "Ask the clerk, or read the board",
              "All day long people ask the same two things: from which station, and in which direction?", 330, 400)
    s.row(60, 55, ("me", "users", "Travellers"), ("ck", "user", "Clerk"), ("bd", "list", "Board"))
    s.row(145, 145, ("h0", None, " "), ("h1", None, "north"), ("h2", None, "south"), h=40, size=14)
    s.row(195, 195, ("a0", None, "Agra"), ("a1", None, "?"), ("a2", None, "?"), h=40, size=14)
    s.row(245, 245, ("b0", None, "Pune"), ("b1", None, "?"), ("b2", None, "?"), h=40, size=14)
    s.say(305, 345)
    s.step("The clerk works out every answer anew, even when the same question comes a minute later.",
           me="warning", ck="warning", say="The same thinking, again and again")
    s.step("But there are only a few questions: two stations, two directions. Four answers cover everything.",
           a0="info", b0="info", h1="info", h2="info", me="ink", say="Only 2 times 2 questions")
    s.step("So the clerk works each one out once and writes it down. One place stays empty: no train goes there.",
           a1={"label": "platform 1"}, a2={"label": "platform 4"}, b1={"label": "platform 2"}, b2={"label": "no train"}, bd="accent", ck="ink", say="Fill every cell once")
    s.step("From now on nobody thinks. Row Agra, column south: platform 4.",
           ck="muted", me="accent", a0="accent", h2="accent", a2="accent", say="Look it up")
    s.step("The parser has the same board. A row is the variable on its stack, a column is the next token, and a cell holds a rule. An empty cell means a syntax error.",
           b2="danger", a0={"label": "variable S"}, b0={"label": "variable A"}, h1={"label": "token a"}, h2={"label": "token b"},
           a1={"label": "rule 1"}, a2={"label": "rule 2"}, b1={"label": "rule 3"}, say="Variable and token give the rule")
    s.save()


def keys():
    s = Story("cd-story-keys", "Two coats on one hook",
              "A cloakroom gives each coat a hook by the first letter of the owner's name. The attendant looks only at that letter.", 320, 380)
    s.row(60, 55, ("p1", "user", "Asha"), ("p2", "user", "Bela"), ("p3", "user", "Anil"), p3="muted")
    s.row(160, 165, ("ha", None, "hook A"), ("hb", None, "hook B"), ("hc", None, "hook C"), h=54, size=15)
    s.say(290, 335)
    s.step("Asha's coat goes to hook A, Bela's to hook B. One letter is enough to find each again.",
           p1="accent", p2="accent", ha="accent", hb="accent", say="One letter decides")
    s.step("Now Anil comes. The letter is A again, and the hook is taken.",
           p1="ink", p2="ink", hb="ink", p3="warning", ha="warning", say="Two claims on hook A")
    s.step("Anil asks for the coat. The attendant knows only the letter A, and two coats hang there. Now only guessing is left.",
           ha="danger", p3="danger", p1="danger", say="A clash: one letter is not enough")
    s.step("In a parser the coats are the rules of one variable, and the hooks are the tokens each rule claims. Hooks with one coat each: the grammar is LL(1).",
           p1={"label": "Rule 1"}, p2={"label": "Rule 2"}, p3={"label": "Rule 3"},
           ha={"label": "token a"}, hb={"label": "token b"}, hc={"label": "token c"}, say="Two rules, one token: not LL(1)")
    s.step("To be sure, compare the rules of one variable only with each other. Another variable has its own cloakroom.",
           ha="danger", hb="info", hc="info", say="Compare inside one variable")
    s.save()


def staff():
    s = Story("cd-story-staff", "Nobody does the whole job",
              "A manager must check an order form: a customer part, a list of articles, and a signature. Each part has an expert.", 330, 400)
    s.icon("m", "user", (320, 55), (170, 45), "order()")
    s.row(170, 170, ("c", "user", "customer()"), ("l", "users", "list()"), ("g", "pen", "sign()"))
    s.row(260, 275, ("f1", None, "Asha, Agra"), ("f2", None, "tea, rice"), ("f3", None, "signature"), h=46)
    for x in ("c", "l", "g"):
        s.arrow(f"a-{x}", "m", x, hidden=True)
    s.say(312, 350)
    s.step("The manager reads nothing alone. The form starts with a customer, so customer() is called. The manager waits.",
           m="warning", a_c="on", c="accent", f1="accent", say="Call the first expert, and wait")
    s.step("customer() reads its part and returns. The manager goes on exactly where the work stopped.",
           a_c="off", c="ink", f1="muted", m="accent", say="Finished, back to the manager")
    s.step("Next comes the list. The expert list() may read as many articles as there are. The manager need not know how.",
           a_l="on", l="accent", f2="accent", m="warning", say="Each expert knows one part")
    s.step("Last the signature. If it is missing, sign() can say exactly what was expected here.",
           a_l="off", l="ink", f2="muted", a_g="on", g="accent", f3="accent", say="Errors are found at the right place")
    s.step("Look at the calls: one on top, three below. This is the tree of the form. In a parser each variable is such an expert, a function of its own.",
           a_c="on", a_l="on", m="info", c="info", l="info", g="info", f3="muted", say="The calls draw the tree")
    s.save()


SCENES = [doors, timetable, keys, staff]

if __name__ == "__main__":
    run_all(*SCENES)
