"""Every SQL query of the timed tests on a real PostgreSQL. Run by hand on a machine with PostgreSQL: `python3 _pg15.py`. Last run: PostgreSQL 16,
every answer as in the key. Where a question prints its own `booking` table, that table is used; where the options are queries, each one runs."""
import itertools
import os
import re
import shutil
import subprocess
import tempfile

from _pg13 import AS, BIN, Session
from _practice import BANK
from dbmslib import ROOT

RAIL = re.sub(r"--.*", "", open(os.path.join(ROOT, "client/src/sql/data/railway.sql"), encoding="utf-8").read())
Q = {i: q for i, q in BANK.items() if i.startswith("nx-dbms-15-03-q") and int(i[-2:]) > 10}


def small(s, q):
    """A question whose options are whole queries: small tables, NULL among them, decide which of them always give the right people."""
    ok = [True] * 4
    s.do("DROP SCHEMA public CASCADE; CREATE SCHEMA public; CREATE TABLE passenger (pid int); CREATE TABLE booking (pid int);")
    for bs in itertools.chain.from_iterable(itertools.product(("NULL", "1", "2"), repeat=n) for n in range(3)):
        s.do("TRUNCATE booking, passenger; INSERT INTO passenger VALUES (1), (2), (3);" + "".join(f"INSERT INTO booking VALUES ({b});" for b in bs))
        want = [str(i) for i in (1, 2, 3) if str(i) not in bs]
        for i, o in enumerate(q["options"]):
            ok[i] &= sorted(s.do(o["t"].strip("`") + ";").split()) == want
    return [l for l, good in zip("ABCD", ok) if good]


def main(home):
    s, n = Session(home), 0
    for i, q in sorted(Q.items()):
        text = q["text"]
        if re.search(r"^`SELECT ", (q.get("options") or [{"t": ""}])[0]["t"]):
            got = small(s, q)
        elif "after `SELECT * FROM fare f WHERE`" in text:
            s.do("DROP SCHEMA public CASCADE; CREATE SCHEMA public; SET client_min_messages = error;")
            s.do(RAIL)
            got = [o["l"] for o in q["options"] if s.do(f"SELECT * FROM fare f WHERE {o['t'].strip('`')};") == "29417|2A|2150"]
        elif "```sql" in text:
            s.do("SET client_min_messages = error; DROP SCHEMA public CASCADE; CREATE SCHEMA public;")
            out = s.do(RAIL)
            assert "ERROR" not in out, out
            if "`booking`, a part of it" in text:
                rows = re.findall(r"^\| (\d+) \| (\d+) \| (\w+) \|$", text, re.M)
                s.do("DROP TABLE payment, booking; CREATE TABLE booking (pid int, train_no int, status text);" + "".join(f"INSERT INTO booking VALUES ({p}, {t}, '{x}');" for p, t, x in rows))
                assert s.do("SELECT count(*) FROM booking;") == "9"
            sql = re.search(r"```sql\n(.*?);?\n```", text, re.S)[1]
            if "\nop\n" in sql:
                got = sum(len(s.do(sql.replace("\nop\n", f"\n{op}\n") + ";").splitlines()) for op in ("UNION", "UNION ALL", "INTERSECT"))
            else:
                out = s.do(sql + ";")
                assert "ERROR" not in out, out
                got = len(out.splitlines()) if "How many rows" in text else int(out)
        else:
            continue
        assert got == q["answer"], (i, got, q["answer"])
        n += 1
    print(s.do("SHOW server_version;"), f"gives the key of all {n} SQL questions")


if __name__ == "__main__":
    home = tempfile.mkdtemp(prefix="pg15")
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
