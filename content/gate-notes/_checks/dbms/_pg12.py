"""The session figures of chapter 12 on a real PostgreSQL: every statement goes through two open psql sessions in the order of the figure, and what
comes back is compared with the figure. Run by hand on a machine with PostgreSQL: `python3 _pg12.py`. Last run: PostgreSQL 16, every line as asserted here.
"""
import os
import re
import shutil
import subprocess
import tempfile
import time

from _figs12 import FIGS
from _lib_run import run, steps
from _pg13 import AS, BIN, Session
from dbmslib import ROOT

SQL = open(os.path.join(ROOT, "client/src/sql/data/railway.sql"), encoding="utf-8").read()
KEYS = {"booking": "pnr", "payment": "pay_id"}


def fresh(s):
    s.do("SET client_min_messages = error; DROP SCHEMA public CASCADE; CREATE SCHEMA public;")
    out = s.do(re.sub(r"--.*", "", SQL))
    assert "ERROR" not in out, out


def where(p):
    if p["table"] == "run":
        train, day = p["row"].split("-")
        return f"train_no = {train} AND day = '2027-01-{day[:2]}'"
    return f"{KEYS[p['table']]} = {p['row']}"


def quote(v):
    return "NULL" if v is None else str(v) if isinstance(v, int) else f"'{v}'"


def write(p, value, one, expr, name):
    if p.get("states") and p["states"][0] is None:
        return f"INSERT INTO {p['table']} VALUES ({', '.join(quote(v) for v in p['states'][value].values())});"
    if one:
        return f"UPDATE run SET seats_left = {expr.replace(name, 'seats_left')} WHERE {where(p)};"
    return p["sql"].replace("{v}", str(value)).replace("WHERE\u00a0…", f"WHERE {where(p)}") + ";"


def play(home, fig, r):
    """One story of a figure. Gives back what each read said, by step."""
    d, s = FIGS[fig], {t: Session(home) for t in "12"}
    fresh(s["1"])
    moves, one = steps(r["script"]), r.get("one")
    states = run(r["script"], d["start"], trace=True)
    if "cut" not in d:
        for x in s.values():
            x.do("BEGIN;")
    seen = {}
    for i, (t, act, x, expr) in enumerate(moves):
        p = d["places"].get(x)
        if act == "r" and not one:
            seen[i] = s[t].do(f"SELECT {p['col']} FROM {p['table']} WHERE {where(p)};")
        elif act == "w":
            out = s[t].do(write(p, states[i][x], one, expr, x))
            assert "ERROR" not in out, (fig, i, out)
        elif act in "ca":
            s[t].do("COMMIT;" if act == "c" else "ROLLBACK;")
    look = Session(home)
    for x, v in states[-1].items():
        p = d["places"][x]
        if p.get("states"):
            now = look.do(f"SELECT count(*) FROM {p['table']} WHERE {where(p)};" if p["states"][0] is None else f"SELECT status FROM booking WHERE {where(p)};")
            assert now == (str(v) if p["states"][0] is None else p["words"][v]), (fig, x, now)
        else:
            assert look.do(f"SELECT {p['col']} FROM {p['table']} WHERE {where(p)};") == str(v), (fig, x)
    for i, said in seen.items():
        x = moves[i][2]
        want = d["places"][x]["words"][states[i][x]] if d["places"][x].get("states") else str(states[i][x])
        yield fig, r["name"], i, said, want


def main(home):
    other, n = [], 0
    for fig, d in FIGS.items():
        if FIGS.files.get(fig, {}).get("view") == "schedules/sessions":
            for r in d["runs"]:
                if (fig, r["name"]) == ("ghost", "Commit too early"):
                    continue  # PostgreSQL does not let it happen: T2 would read 0, and its UPDATE would wait for T1.
                n += 1
                other += [(f, name, said, want) for f, name, _, said, want in play(home, fig, r) if said != want]
    # Reads that PostgreSQL answers otherwise: it never shows a value that is not committed.
    assert other == [("ex-report", "The report", "CNF", "CAN"), ("which", "Dirty read", "2", "0")], other
    # Two bookings in one statement each: the second one waits for the row and then goes on with the new number.
    a, b = Session(home), Session(home)
    fresh(a)
    less = "UPDATE run SET seats_left = seats_left - 1 WHERE train_no = 29417 AND day = '2027-01-21';"
    a.do("BEGIN;"), b.do("BEGIN;"), a.do(less), b.send(less)
    time.sleep(0.3)
    a.do("COMMIT;"), b.get(), b.do("COMMIT;")
    assert a.do("SELECT seats_left FROM run WHERE train_no = 29417 AND day = '2027-01-21';") == "0"
    # The phantom, and the rules of the table that stop a wrong booking.
    p = FIGS["phantom"]
    count = f"SELECT count(*) FROM booking WHERE train_no = {p['train']} AND day = '2027-01-16';"
    a.do("BEGIN;")
    assert a.do(count) == "3"
    b.do(f"INSERT INTO booking VALUES ({p['pnr']}, {p['pid']}, {p['train']}, '2027-01-16', NULL, 'WL');")
    assert a.do(count) == "4"
    a.do("COMMIT;")
    assert 'violates check constraint "run_seats_left_check"' in a.do("UPDATE run SET seats_left = seats_left - 1 WHERE train_no = 29101 AND day = '2027-01-15';")
    # Fares: the low ones first raises two of them twice. An integer column rounds 1557.6.
    fresh(a)
    a.do("UPDATE fare SET amount = amount * 1.2 WHERE amount <= 1200;"), a.do("UPDATE fare SET amount = amount * 1.1 WHERE amount > 1200;")
    assert a.do("SELECT count(*), min(amount) FROM fare WHERE amount = 1558;") == "2|1558"
    print(a.do("SHOW server_version;"), f"does what {n} stories of the session figures say")


if __name__ == "__main__":
    home = tempfile.mkdtemp(prefix="pg12")
    if AS:
        shutil.chown(home, "postgres")
    data = os.path.join(home, "data")
    call = lambda *c: subprocess.run(AS + list(c), check=True, stdout=subprocess.DEVNULL)  # noqa: E731
    call(f"{BIN}/initdb", "-D", data, "-A", "trust", "-U", "postgres")
    call(f"{BIN}/pg_ctl", "-D", data, "-w", "-l", os.path.join(home, "log"), "-o", f"-k {home} -h ''", "start")
    try:
        main(home)
    finally:
        call(f"{BIN}/pg_ctl", "-D", data, "-w", "-m", "immediate", "stop")
        shutil.rmtree(home, ignore_errors=True)
