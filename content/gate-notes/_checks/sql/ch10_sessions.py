#!/usr/bin/env python3
"""Chapter 10: the two-session figures against a real PostgreSQL server.

The figures run on NexoraDB, because PostgreSQL in the browser has one connection. This check sends the same statements
to two real connections (a server of its own in a temporary folder) and compares after every step: rows, command tags,
error codes, who waits, who goes on, and what everybody else sees. Without a PostgreSQL server on the machine it says so
and does nothing.
"""
import glob
import json
import os
import queue
import shutil
import subprocess
import sys
import tempfile
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))
BIN = next(iter(sorted(glob.glob('/usr/lib/postgresql/*/bin'), reverse=True)), None) or (os.path.dirname(shutil.which('initdb') or '') or None)
if not BIN:
    print('no PostgreSQL server here: the two-session figures were not compared')
    sys.exit(0)

runs = [json.loads(x) for x in subprocess.run(['node', os.path.join(HERE, 'ch10_play.mjs')], capture_output=True, text=True, check=True).stdout.splitlines()]
home = tempfile.mkdtemp(prefix='sql10-')
# initdb refuses to run as root.
AS = ['runuser', '-u', 'postgres', '--'] if os.getuid() == 0 else []
if AS:
    shutil.chown(home, 'postgres')
data = os.path.join(home, 'data')
# The later of two waiting sessions finds the deadlock, as in the model: its check runs when the circle is there.
OPTS = f"-k {home} -c listen_addresses='' -c deadlock_timeout=80ms -c fsync=on"

# Seconds for a statement that has to end. A busy build machine once took more than 5 for the first write.
PATIENCE = 60


def pg(*args):
    subprocess.run([*AS, os.path.join(BIN, args[0]), *args[1:]], check=True, capture_output=True, cwd=home)


def start():
    pg('pg_ctl', '-D', data, '-w', '-l', os.path.join(home, 'log'), '-o', OPTS, 'start')


class Session:
    def __init__(self):
        self.p = subprocess.Popen([*AS, os.path.join(BIN, 'psql'), '-XAt', '-h', home, '-d', 'postgres', '-v', 'VERBOSITY=sqlstate'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1, cwd=home)
        self.q = queue.Queue()
        threading.Thread(target=lambda: [self.q.put(x.rstrip('\n')) for x in self.p.stdout], daemon=True).start()
        self.lines = []
        self.busy = False

    def send(self, sql):
        self.lines, self.busy = [], True
        self.p.stdin.write(f'{sql};\n\\echo =done=\n')

    def look(self, seconds):
        """Reads until the statement has ended; False when it still runs after that time."""
        end = time.time() + seconds
        while self.busy and time.time() < end:
            try:
                x = self.q.get(timeout=max(0.001, end - time.time()))
            except queue.Empty:
                break
            if x == '=done=':
                self.busy = False
            else:
                self.lines.append(x)
        return not self.busy

    def said(self):
        error = next((x.split()[-1] for x in self.lines if x.startswith('ERROR:')), None)
        return {'error': error, 'lines': [x for x in self.lines if not x.startswith(('ERROR:', 'WARNING:'))]}

    def ask(self, sql):
        self.send(sql)
        assert self.look(PATIENCE), sql
        return self.said()['lines']


bad = 0


def same(where, real, model):
    global bad
    if real != model:
        bad += 1
        print(f'{where}\n   PostgreSQL {real}\n   the figure {model}')


try:
    pg('initdb', '-D', data, '-A', 'trust', '-U', 'postgres', '--locale=C')
    start()
    steps = 0
    for r in runs:
        out = Session()
        out.ask('DROP SCHEMA public CASCADE; CREATE SCHEMA public; SET client_min_messages = error')
        out.ask(r['setup'])
        two = [Session(), Session()]
        for k, t in enumerate(r['steps']):
            steps += 1
            where = f"{r['figure']} at {r['level']}, step {k + 1}: {t['sql']}"
            if t['sql'] == 'CRASH':
                pg('pg_ctl', '-D', data, '-m', 'immediate', '-w', 'stop')
                start()
                out, two = Session(), [Session(), Session()]
            else:
                me = two[t['by']]
                waiting = [s for s in two if s.busy]
                me.send(t['sql'])
                ended = me.look(0.4 if t['waits'] else PATIENCE)
                same(f'{where} (does it wait?)', not ended, t['waits'])
                if ended:
                    same(where, me.said(), {'error': t['error'], 'lines': t['lines']})
                woke = [s for s in waiting if s.look(0.4 if not any(two[w['by']] is s for w in t['woke']) else PATIENCE)]
                same(f'{where} (who goes on?)', [two.index(s) for s in woke], [w['by'] for w in t['woke']])
                for s, w in zip(woke, t['woke']):
                    same(f'{where} (after the wait)', s.said(), {'error': w['error'], 'lines': w['lines']})
            same(f'{where} (committed)', out.ask(r['watch']), t['committed'])
        for s in two:  # a figure may end with an open transaction, and its locks would block the next one
            s.ask('ROLLBACK')
        for s in [out, *two]:
            s.p.kill()
            s.p.wait()
    print(f'{len(runs)} runs, {steps} steps on a real server: {"all the same" if not bad else f"{bad} differences"}')
finally:
    subprocess.run([*AS, os.path.join(BIN, 'pg_ctl'), '-D', data, '-m', 'immediate', 'stop'], capture_output=True, cwd=home)
    shutil.rmtree(home, ignore_errors=True)
sys.exit(1 if bad else 0)
