"""The figures of chapter 19. Run `python3 content/gate-notes/_checks/dbms/_figs19.py` after a change."""
from _figs import Figures

FIGS = Figures("19")
add = FIGS.add

# ── replication ─────────────────────────────────────────────────────────────
add("log", "beyond/log", "The log travels", "The follower does what a database does after a crash.", wide=True)
add("wipe", "beyond/wipe", "A copy is not a backup", "Then choose the backup.", wide=True, copy="follower")
LAG = dict(delays=[20, 120], from_="2 seats", to="1 seat")
add("lag", "beyond/lag", "Who knows of the booking?", "Change the machine and the moment of your read.", wide=True, at=60, on=2, **LAG)
add("ex-own", "beyond/lag", "Where is my booking?", delays=[30, 90], from_="nothing", to="4114", at=50, on=2, fixed=True)
add("ex-near", "beyond/lag", "Both followers are quick", delays=[10, 40], from_="1 seat", to="0 seats", at=60, on=2, fixed=True)
CRASH = dict(first=4114, commits=[0, 40, 80, 120], away=[10, 45], crash=125)
add("failover", "beyond/failover", "The leader dies", "Which bookings survive?", wide=True, **CRASH)
add("ex-none", "beyond/failover", "Told too early", first=4114, commits=[0, 20, 40], away=[25, 30], crash=50, waits="none", fixed=True)
add("ex-all", "beyond/failover", "Waiting for both", first=4114, commits=[0, 40, 80], away=[10, 45], crash=100, waits="all", fixed=True)

# ── sharding ────────────────────────────────────────────────────────────────
add("split", "beyond/split", "Copy it, or cut it", "Only one of the two makes writing faster.", wide=True, cols=["pnr", "pid", "train_no"], rows=6)
RING = [dict(id="M1", at=20), dict(id="M2", at=55), dict(id="M3", at=85)]
RING_KEYS = [5, 14, 28, 37, 49, 62, 74, 93]
add("circle", "beyond/circle", "Machines on a circle", "One joins, or one breaks: who notices it?", wide=True, machines=RING, keys=RING_KEYS, extra=dict(id="M4", at=40), dies="M2")
PNRS = list(range(4101, 4113))
add("place", "beyond/place", "Twelve bookings, three machines", "Then switch the rule. What is good for one question is bad for the next.", wide=True, keys=PNRS, ends=[4104, 4108], more=[4104, 4108, 4110], range=[4105, 4107])
add("ex-hot", "beyond/place", "Every new booking on one machine", keys=[4114, 4115, 4116, 4117, 4118, 4119], ends=[4104, 4108], more=[4104, 4108, 4116], range=[4117, 4119], rule="range", fixed=True)
add("ex-mod", "beyond/place", "From four machines to five", keys=[4110, 4111, 4112, 4113, 4114, 4115, 4116, 4117], ends=[4111, 4113, 4115], more=[4111, 4113, 4115, 4116], range=[4112, 4113], rule="hash", fixed=True)
SHARDS = dict(machines=3, keys=["pid", "train_no", "day"])
add("ask", "beyond/ask", "Three questions, three machines", "Choose the column that names the machine.", wide=True, **SHARDS)
add("ex-asha", "beyond/ask", "Asha looks at her bookings", key="train_no", only=0, fixed=True, **SHARDS)
add("ex-list", "beyond/ask", "The list for the conductor", key="day", only=1, fixed=True, **SHARDS)

# ── consistency ─────────────────────────────────────────────────────────────
add("half", "beyond/half", "Half a booking", "Then commit the money first.", wide=True)
add("quorum", "beyond/quorum", "Enough copies to be sure", "Set both to 1. Then find the smallest numbers that are safe.", wide=True, n=5, r=3, w=3)
add("commit", "beyond/commit", "All or nobody", "Time runs down. Choose what goes wrong.", wide=True)
add("ex-no", "beyond/commit", "One machine says no", crash="no", fixed=True)
add("ex-late", "beyond/commit", "Asleep when the decision came", crash="after", fixed=True)
add("cut", "beyond/cut", "One seat, and a broken cable", "Choose what the machines shall do while the cable is cut.", wide=True)
add("ex-one-one", "beyond/quorum", "Fast, and perhaps old", n=3, r=1, w=1, fixed=True)
add("ex-two-two", "beyond/quorum", "Two and two of three", n=3, r=2, w=2, fixed=True)

if __name__ == "__main__":
    FIGS.write()
