# Prints "<fact>\t<result>" for every fact in compare-data.ts that a run can show.
def out(k, *v): print(k + "\t" + " ".join(str(x) for x in v))
def stops(k, f):
    try: out(k, f())
    except Exception: out(k, "stops with an error")

n = int(input())
out("readnum", n)
print("print\t", end="")
print("Hi")
x = 5
out("make", x)
x = 6
out("change", x)
x = "six"
out("retype", x)
out("divide", 7 / 2)
out("remainder", -7 % 3)
x = 2147483647
out("overflow", x + 1)
s = "नमस्ते"
out("length", len(s))
a, b = "ab", "cd"
out("join", a + b)
stops("textplus", lambda: "1" + 2)
x = 3.14159
out("decimals", f"{x:.2f}")
a, b = True, False
out("and", str(a and b).lower())
x = 0
r = "counts as false"
if x:
    r = "counts as true"
out("zero", r)
a, b = "".join(["h", "i"]), "".join(["h", "i"])
out("sametext", str(a == b).lower())
x = 2
if x > 5:
    out("chain", "first")
elif x > 1:
    out("chain", "second")
ok = True
out("pick", 1 if ok else 0)
ran = 0
match 1:
    case 1:
        ran += 1
    case 2:
        ran += 1
out("fall", "runs both cases" if ran == 2 else "runs one case")
r = []
for i in range(3):
    r.append(i)
out("count", *r)
x, r = 2, []
while x > 0:
    r.append(x)
    x -= 1
out("while", *r)
a, r = [5, 6], []
for v in a:
    r.append(v)
out("walk", *r)
def add(a, b):
    return a + b
out("define", add(2, 3))
def hi(n=1):
    return n
out("default", hi())
def two(a, b):
    return a, b
out("two", *two(1, 2))
if ok: y = 1
out("after", "still there" if y == 1 else "gone")
x = 1
if ok:
    x = 2
out("shadow", x)
a = [1, 2]
b = a
b[0] = 9
out("alias", "yes, it is one list" if a[0] == 9 else "no, b is a copy")
def change(n):
    n = 9
n = 1
change(n)
out("param", n)
def fact(n):
    return 1 if n == 0 else n * fact(n - 1)
out("self", fact(5))
def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)
stops("deep", lambda: depth(5000))
f = lambda x: x + 1
out("anon", f(2))
fs = []
for i in range(3):
    fs.append(lambda: i)
out("remember", *[f() for f in fs])
a = [1, 2]
a.append(3)
out("add", *a)
out("negative", a[-1])
i = 9
stops("past", lambda: a[i])
s = "hello"
out("slice", s[1:3])
def setchar():
    s[0] = "J"
stops("setchar", setchar)
m = {}
m["a"] = 1
out("put", m["a"])
stops("missing", lambda: m["z"])
a = [1, 2, 3]
out("double", *[x * 2 for x in a])
a = [10, 9, 1]
a.sort()
out("sort", *a)
