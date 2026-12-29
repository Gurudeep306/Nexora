"""The whole system a second time (client/src/motion/system/rules/whole.ts), for tests/system-rules.test.js.
Here every program is a generator that asks the kernel for one thing after another, and the clock goes on by one ms at a time.
{"kind": "whole", "app": [["work", 2, ""]], "music": [...], "frames": 4, "turn": 3, "disk": 8, "until": 56} gives who ran in every ms,
every trip to the disk (when, for whom, which page, what had to go), what was printed when, who ended when, and the memory at the end."""
from collections import OrderedDict, deque

TAP = 2


class Kernel:
    def __init__(self, c):
        self.c, self.t = c, 0
        self.memory = OrderedDict()  # page: True when it is there, False on its way; the one used last at the end
        self.ready, self.line, self.owner, self.disk = deque(), {}, {}, deque()
        self.trips, self.prints, self.ends, self.ran = [], [], [], []
        self.now, self.left, self.free_at = None, c["turn"], None
        self.children, self.dead, self.waiting = {}, set(), set()
        self.alive = {}

    # what a program is made of ---------------------------------------------------------------------------------------
    def body(self, name, image, lines, start=0):
        i = start
        while i < len(lines):
            op, n, word = lines[i]
            for _ in range(n if op == "work" else 1):
                yield ("page", image)
                if op == "use":
                    yield ("pages", image, f"{image}{n}")
                yield ("ms",)
            i += 1
            if op == "read":
                yield ("file", word)
            elif op == "lock":
                yield ("lock", word)
            elif op == "unlock":
                yield ("unlock", word)
            elif op == "print":
                self.prints.append([self.t, name, word])
            elif op == "fork":
                self.born("App2", name, self.body("App2", image, lines, i))
            elif op == "wait":
                yield from self.waits(name, image)

    def waits(self, name, image):
        """After its first ms: sleeps until its child has ended, and then the call needs one ms more."""
        kid = self.children.get(name)
        if kid and kid not in self.dead:
            yield ("child", kid)
            yield ("page", image)
            yield ("ms",)
        if kid:
            self.children.pop(name)
            self.dead.discard(kid)

    def home(self):
        yield ("page", "H")
        yield ("ms",)
        self.born("App", "Home", self.app())
        yield ("page", "H")
        yield ("ms",)
        yield from self.waits("Home", "H")
        self.collected = True
        yield ("forever",)

    def app(self):
        yield ("page", "H")
        yield ("ms",)
        yield from self.body("App", "A", self.c["app"])

    def music(self):
        while True:
            yield from self.body("Music", "M", self.c["music"])

    def born(self, name, parent, what):
        self.alive[name] = what
        self.children[parent] = name
        self.ready.append(name)

    # what the kernel does with it ------------------------------------------------------------------------------------
    def bring(self, who, page):
        if page in self.memory and not self.memory[page]:
            next(q for q in self.disk if q[0] == page)[1].append(who)
            return
        out = None
        if len(self.memory) == self.c["frames"]:
            out = next(p for p, there in self.memory.items() if there)
            del self.memory[out]
        self.memory[page] = False
        self.trips.append([self.t, who, page, out])
        if not self.disk:
            self.free_at = self.t + self.c["disk"]
        self.disk.append((page, [who]))

    def there(self, page):
        if self.memory.get(page):
            self.memory.move_to_end(page)
            return True
        return False

    def serve(self, who, ask):
        """One wish of the running process. True: it goes on at once. False: it sleeps now, and the wish is met or will be tried again."""
        kind = ask[0]
        if kind == "page" or kind == "pages":
            for p in ask[1:]:
                if not self.there(p):
                    self.bring(who, p)
                    self.again[who] = ask
                    return False
        elif kind == "file":
            if not self.there(ask[1]):
                self.bring(who, ask[1])
                return False
        elif kind == "lock":
            if self.owner.get(ask[1]):
                self.line.setdefault(ask[1], deque()).append(who)
                return False
            self.owner[ask[1]] = who
        elif kind == "unlock":
            if self.owner.get(ask[1]) == who:
                line = self.line.get(ask[1])
                self.owner[ask[1]] = line.popleft() if line else None
                if self.owner[ask[1]]:
                    self.ready.append(self.owner[ask[1]])
        elif kind == "child":
            self.waiting.add(who)
            return False
        elif kind == "forever":
            return False
        return True

    def end(self, who):
        self.ends.append([self.t, who])
        del self.alive[who]
        kid = self.children.pop(who, None)
        self.dead.discard(kid)
        if kid:
            self.orphans.add(kid)
        if not {"App", "App2"} & set(self.alive):
            for p in [p for p, there in self.memory.items() if there and p[0] == "A"]:
                del self.memory[p]
        parent = next((p for p, k in self.children.items() if k == who), None)
        if parent and who not in self.orphans:
            self.dead.add(who)
            if parent in self.waiting:
                self.waiting.discard(parent)
                self.ready.append(parent)

    def run(self, until):
        self.again, self.orphans, self.collected = {}, set(), False
        self.memory["H"] = self.memory["M"] = True
        self.alive = {"Home": self.home(), "Music": self.music()}
        self.now = "Music"
        while True:
            if self.t == TAP and not getattr(self, "tapped", False):
                self.tapped = True
                self.ready.append("Home")
            if self.disk and self.t == self.free_at:
                page, who = self.disk.popleft()
                self.memory[page] = True
                self.memory.move_to_end(page)
                self.ready.extend(who)
                if self.disk:
                    self.free_at = self.t + self.c["disk"]
            # Whoever has the processor asks for things until one of them takes time.
            busy = False
            while not busy:
                if self.now is None:
                    if not self.ready:
                        break
                    self.now, self.left = self.ready.popleft(), self.c["turn"]
                who = self.now
                ask = self.again.pop(who, None) or next(self.alive[who], ("end",))
                if ask[0] == "end":
                    self.end(who)
                    self.now = None
                elif self.left == 0 and ask[0] in ("page", "pages", "ms"):
                    self.again[who] = ask
                    if self.ready:
                        self.ready.append(who)
                        self.now = None
                    else:
                        self.left = self.c["turn"]
                elif ask[0] == "ms":
                    busy = True
                elif not self.serve(who, ask):
                    self.now = None
            if self.t >= until:
                break
            self.ran.append(self.now or "")
            self.left -= 1
            self.t += 1
            # What the call of this ms brings about comes before anything that interrupts now.
            while self.now:
                ask = next(self.alive[self.now], ("end",))
                if ask[0] in ("page", "pages", "ms", "end"):
                    self.again[self.now] = ask
                    break
                if not self.serve(self.now, ask):
                    self.now = None
        gone = lambda xs: [x for x in xs if x[0] <= until]
        return {"ran": self.ran, "trips": gone(self.trips), "prints": gone(self.prints), "ends": gone(self.ends), "memory": sorted(p for p, there in self.memory.items() if there)}


def answer(c):
    return Kernel(c).run(c["until"])
