"""One cable and one radio cell, walked tick by tick: the slow and obvious way, to test the rules the animations run on.

Whole numbers only: a tick is one unit of time, and a place is so many ticks from the left end.
"""


def walk(hosts, rule):
    """What each host sends, as [name, from, to]. rule: listen (False, 'one', 'non', 'p'), detect, jam, gap, slot."""
    listen, detect, jam, gap, slot = (rule[k] for k in ("listen", "detect", "jam", "gap", "slot"))
    live = [dict(h, dice=list(h["dice"]), wake=h["ready"], mode="want", hits=0) for h in hosts]
    talks = []

    def hears(h, t):
        return any(n != h["name"] and t0 <= t - abs(x - h["x"]) < t1 for n, x, t0, t1 in talks)

    def quiet(h, t):
        return not any(hears(h, u) for u in range(max(0, t - gap), t + 1))

    t = 0
    while any(h["mode"] != "done" for h in live):
        for h in live:
            again = True
            while again:
                again = False
                if h["mode"] == "jam" and t == h["wake"]:
                    h["hits"] += 1
                    if h["hits"] == 16:
                        h["mode"] = "done"
                        continue
                    h["wake"] = t + h["dice"].pop(0) % 2 ** min(h["hits"], 10) * slot
                    h["mode"], again = "want", True
                elif h["mode"] == "want" and t >= h["wake"]:
                    if listen and not quiet(h, t):
                        if listen == "non":
                            h["wake"] = t + h["dice"].pop(0) * slot
                        continue
                    if listen == "p" and h["dice"].pop(0) == 0:
                        h["wake"] = t + slot
                        continue
                    h["mode"], h["since"] = "send", t
                    talks.append([h["name"], h["x"], t, t + h["tt"]])
                    h["talk"] = talks[-1]
                    again = True
                elif h["mode"] == "send" and t == h["since"] + h["tt"]:
                    h["mode"] = "done"
                elif h["mode"] == "send" and detect and hears(h, t):
                    h["talk"][3] = h["wake"] = t + jam
                    h["mode"], again = "jam", True
        t += 1
        assert t < 10**6
    return sorted(([n, a, b] for n, _, a, b in talks), key=lambda s: (s[1], s[0]))


def wifi(radios, air):
    """802.11 in one cell: [name, from, 'frame' or 'collision'] for everything that is sent."""
    live = [dict(r, left=r["count"][0], dice=r["count"][1:]) for r in radios]
    out, quiet_since, t = [], 0, 0
    while live:
        # The air has been quiet for a DIFS and for the slots this radio still counts.
        ready = [r for r in live if t - max(quiet_since, r["ready"]) == air["difs"] + r["left"] * air["slot"]]
        if not ready:
            t += 1
            continue
        for r in live:
            if r not in ready:
                counted = max(0, t - max(quiet_since, r["ready"]) - air["difs"]) // air["slot"]
                r["left"] -= counted
        good = len(ready) == 1
        for r in ready:
            out.append([r["name"], t, "frame" if good else "collision"])
        t = quiet_since = t + max(r["tt"] for r in ready) + (air["sifs"] + air["ack"] if good else 0)
        for r in ready:
            if good:
                live.remove(r)
            else:
                r["left"] = r["dice"].pop(0)
    return sorted(out, key=lambda e: (e[1], e[0]))
