"""What a real PostgreSQL does in the lessons on versions, isolation levels, deadlock and locks. Run by hand on a machine with PostgreSQL:
`python3 _pg13.py` (it makes a throwaway server of its own; psql, initdb and pg_ctl are needed). Last run: PostgreSQL 16, every line as asserted here.
"""
import glob
import os
import re
import shutil
import subprocess
import tempfile
import time

BIN = sorted(glob.glob("/usr/lib/postgresql/*/bin"))[-1]
AS = ["runuser", "-u", "postgres", "--"] if os.geteuid() == 0 else []


class Session:
    """One psql that stays open; `do` sends a line and gives back what came until the next mark."""
    def __init__(self, where):
        self.p = subprocess.Popen(AS + ["psql", "-X", "-q", "-A", "-t", "-h", where, "-U", "postgres", "postgres"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)

    def send(self, sql):
        self.p.stdin.write(sql + "\n\\echo ---\n")
        self.p.stdin.flush()

    def get(self):
        out = []
        while (line := self.p.stdout.readline().rstrip("\n")) != "---":
            out.append(line)
        return "\n".join(out)

    def do(self, sql):
        self.send(sql)
        return self.get()


def fresh(s):
    s.do("DROP TABLE IF EXISTS run; CREATE TABLE run (train_no int, day date, seats_left int, PRIMARY KEY (train_no, day)); INSERT INTO run VALUES (29101, '2027-01-15', 2), (29101, '2027-01-16', 1);"
         "DROP TABLE IF EXISTS counter; CREATE TABLE counter (name text PRIMARY KEY, open boolean); INSERT INTO counter VALUES ('A', true), ('B', true);"
         "DROP TABLE IF EXISTS booking; CREATE TABLE booking (seat int PRIMARY KEY); INSERT INTO booking VALUES (10), (14), (18), (26);")


FREE = "SELECT seats_left FROM run WHERE train_no = 29101 AND day = '2027-01-15';"


def main(where):
    a, b = Session(where), Session(where)
    begin = lambda s, level: s.do(f"BEGIN ISOLATION LEVEL {level};")  # noqa: E731
    # A dirty read is not possible, not even at the lowest level.
    fresh(a)
    begin(a, "READ UNCOMMITTED"), begin(b, "READ UNCOMMITTED")
    a.do("UPDATE run SET seats_left = 1 WHERE train_no = 29101 AND day = '2027-01-15';")
    assert b.do(FREE) == "2"
    a.do("ROLLBACK;"), b.do("ROLLBACK;")
    # Two reads, two answers: read committed yes, repeatable read no.
    for level, second in (("READ COMMITTED", "1"), ("REPEATABLE READ", "2")):
        fresh(a)
        begin(a, level)
        assert a.do(FREE) == "2"
        b.do("UPDATE run SET seats_left = 1 WHERE train_no = 29101 AND day = '2027-01-15';")
        assert a.do(FREE) == second, level
        a.do("COMMIT;")
    # A phantom: the standard allows it at repeatable read, PostgreSQL does not show it.
    count = "SELECT count(*) FROM booking WHERE seat BETWEEN 12 AND 20;"
    for level, second in (("READ COMMITTED", "3"), ("REPEATABLE READ", "2")):
        fresh(a)
        begin(a, level)
        assert a.do(count) == "2"
        b.do("INSERT INTO booking VALUES (16);")
        assert a.do(count) == second, level
        a.do("COMMIT;")
    # A lost update: read, think, write back. Read committed loses it, repeatable read refuses the second one.
    for level in ("READ COMMITTED", "REPEATABLE READ"):
        fresh(a)
        begin(a, level), begin(b, level)
        assert a.do(FREE) == b.do(FREE) == "2"
        a.do("UPDATE run SET seats_left = 1 WHERE train_no = 29101 AND day = '2027-01-15';")
        b.send("UPDATE run SET seats_left = 0 WHERE train_no = 29101 AND day = '2027-01-15';")  # waits for the row lock
        time.sleep(0.3)
        a.do("COMMIT;")
        said = b.get()
        b.do("COMMIT;")
        assert a.do(FREE) == ("0" if level == "READ COMMITTED" else "1")
        assert ("could not serialize access due to concurrent update" in said) == (level == "REPEATABLE READ"), said
    # The same without reading first: the row is read again after the wait.
    fresh(a)
    begin(a, "READ COMMITTED"), begin(b, "READ COMMITTED")
    a.do("UPDATE run SET seats_left = seats_left - 1 WHERE train_no = 29101 AND day = '2027-01-15';")
    b.send("UPDATE run SET seats_left = seats_left - 1 WHERE train_no = 29101 AND day = '2027-01-15';")
    time.sleep(0.3)
    a.do("COMMIT;"), b.get(), b.do("COMMIT;")
    assert a.do(FREE) == "0"
    # Write skew: repeatable read lets it through, serializable does not.
    for level in ("REPEATABLE READ", "SERIALIZABLE"):
        fresh(a)
        begin(a, level), begin(b, level)
        assert a.do("SELECT open FROM counter WHERE name = 'B';") == b.do("SELECT open FROM counter WHERE name = 'A';") == "t"
        a.do("UPDATE counter SET open = false WHERE name = 'A';")
        said = b.do("UPDATE counter SET open = false WHERE name = 'B';")
        said += a.do("COMMIT;") + b.do("COMMIT;")
        assert a.do("SELECT count(*) FROM counter WHERE open;") == ("0" if level == "REPEATABLE READ" else "1")
        assert ("could not serialize access due to read/write dependencies among transactions" in said) == (level == "SERIALIZABLE"), said
    # Row versions carry the number of the transaction that made them and of the one that ended them.
    fresh(a)
    begin(a, "REPEATABLE READ")
    first = a.do("SELECT xmin, xmax, seats_left FROM run WHERE train_no = 29101 AND day = '2027-01-15';").split("|")
    b.do("UPDATE run SET seats_left = 1 WHERE train_no = 29101 AND day = '2027-01-15';")
    old, new = a.do("SELECT xmin, xmax, seats_left FROM run WHERE train_no = 29101 AND day = '2027-01-15';").split("|"), b.do("SELECT xmin, xmax, seats_left FROM run WHERE train_no = 29101 AND day = '2027-01-15';").split("|")
    assert first[1] == "0" and old[0] == first[0] and old[1] == new[0] and new[1] == "0" and (old[2], new[2]) == ("2", "1")
    a.do("COMMIT;")
    # A deadlock is found and one of the two is rolled back.
    fresh(a)
    a.do("BEGIN; UPDATE run SET seats_left = 1 WHERE train_no = 29101 AND day = '2027-01-15';"), b.do("BEGIN; UPDATE run SET seats_left = 0 WHERE train_no = 29101 AND day = '2027-01-16';")
    a.send("UPDATE run SET seats_left = 2 WHERE train_no = 29101 AND day = '2027-01-16';")
    time.sleep(0.2)
    b.send("UPDATE run SET seats_left = 3 WHERE train_no = 29101 AND day = '2027-01-15';")
    said = a.get() + b.get()
    assert "deadlock detected" in said and re.search(r"waits for ShareLock on transaction", said)
    a.do("ROLLBACK;"), b.do("ROLLBACK;")
    assert a.do("SHOW deadlock_timeout;") == "1s" and a.do("SHOW default_transaction_isolation;") == "read committed"
    print(a.do("SHOW server_version;"), "does what the lessons say")


if __name__ == "__main__":
    home = tempfile.mkdtemp(prefix="pg13")
    if AS:
        shutil.chown(home, "postgres")
    data = os.path.join(home, "data")
    run = lambda *c: subprocess.run(AS + list(c), check=True, stdout=subprocess.DEVNULL)  # noqa: E731
    run(f"{BIN}/initdb", "-D", data, "-A", "trust", "-U", "postgres")
    run(f"{BIN}/pg_ctl", "-D", data, "-w", "-l", os.path.join(home, "log"), "-o", f"-k {home} -h ''", "start")
    try:
        main(home)
    finally:
        run(f"{BIN}/pg_ctl", "-D", data, "-w", "-m", "immediate", "stop")
        shutil.rmtree(home, ignore_errors=True)
