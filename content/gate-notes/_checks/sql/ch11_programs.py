"""The programs of chapter 11, line by line (figures with the view engine/program).

    python3 content/gate-notes/_checks/sql/ch11_programs.py --write

Nobody types what a variable holds. For each program this file writes a second
function that keeps notes (the line, the variables, what a condition gave) and
returns them; PostgreSQL runs both while the notes are built, and the view
refuses a figure in which the two disagree. Never edit the figures by hand.

A body is written one statement a line. The notes are kept in a variable,
because an EXCEPTION block takes back what a program has written to tables.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MACHINES = os.path.join(HERE, '..', '..', 'sql', 'machines')
FIGURES = {}


def noted(body, names):
    """The body again, with a note after each statement and before each decision."""
    var = 'jsonb_build_object(' + ', '.join(f"'{v}', {v}" for v in names) + ')'
    note = lambda n, more='': f"nx := nx || jsonb_build_object('line', {n}, 'vars', {var}{more});"
    out, ifs, declared = [], [], False
    for n, line in enumerate(body.split('\n'), 1):
        s = line.strip()
        word = re.split(r'[\s;(]', s.upper(), maxsplit=1)[0]
        here = f'nl := {n};'
        if word == 'DECLARE':
            declared = True
            out += [line, "nx jsonb := '[]'; nl integer; nb boolean; nr jsonb;"]
        elif word == 'BEGIN' and not any(x.strip() == 'BEGIN' for x in out):
            out += ([] if declared else ["DECLARE nx jsonb := '[]'; nl integer; nb boolean; nr jsonb;"]) + ['BEGIN', 'BEGIN', note(0), 'BEGIN']
        elif 'BEGIN' not in out:
            out.append(line)
        elif m := re.fullmatch(r'IF (.+) THEN', s):
            ifs.append(1)
            out.append(f"{here} nb := {m[1]}; {note(n, chr(44) + ' ' + chr(39) + 'yes' + chr(39) + ', nb')} IF nb THEN")
        elif m := re.fullmatch(r'ELSIF (.+) THEN', s):
            ifs[-1] += 1
            out.append(f"ELSE {here} nb := {m[1]}; {note(n, ', ' + chr(39) + 'yes' + chr(39) + ', nb')} IF nb THEN")
        elif s == 'END IF;':
            out.append('END IF; ' * ifs.pop())
        elif m := re.fullmatch(r'WHILE (.+) LOOP', s):
            out.append(f"LOOP {here} nb := {m[1]}; {note(n, ', ' + chr(39) + 'yes' + chr(39) + ', nb')} EXIT WHEN nb IS NOT TRUE;")
        elif m := re.fullmatch(r'EXIT WHEN (.+);', s):
            out.append(f"{here} nb := {m[1]}; {note(n, ', ' + chr(39) + 'yes' + chr(39) + ', nb')} EXIT WHEN nb;")
        elif word == 'FOR':
            out.append(f'{line} {here} {note(n)}')
        elif s == 'RETURN;':
            out.append(f'{here} {note(n)} RETURN nx;')
        elif m := re.fullmatch(r'RETURN NEXT (.+);', s):
            out.append(f"{here} {note(n, f', {chr(39)}rows{chr(39)}, jsonb_build_array(jsonb_build_object({chr(39)}value{chr(39)}, {m[1]}))')}")
        elif m := re.fullmatch(r'RETURN QUERY (.+);', s):
            out.append(f"{here} SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]') INTO nr FROM ({m[1]}) t; {note(n, ', ' + chr(39) + 'rows' + chr(39) + ', nr')}")
        elif m := re.fullmatch(r'RETURN (.+);', s):
            out.append(f"{here} {note(n, ', ' + chr(39) + 'ret' + chr(39) + ', ' + m[1])} RETURN nx;")
        elif m := re.fullmatch(r'WHEN (\w+) THEN', s):
            out.append(f"{line} {note('nl', ', ' + chr(39) + 'error' + chr(39) + ', SQLERRM')} {note(n, ', ' + chr(39) + 'error' + chr(39) + ', ' + chr(39) + 'caught' + chr(39))}")
        elif word in ('BEGIN', 'END', 'ELSE', 'EXCEPTION', 'LOOP') and s != 'END;':
            out.append(line)
        elif word == 'RAISE':
            out.append(f'{here} {line}')
        elif s == 'END;':
            out.append(line)
        else:
            out.append(f'{here} {line} {note(n)}')
    # The last END closes the inner block; what nobody caught is noted there.
    assert out[-1].strip() == 'END;', out[-1]
    out[-1] = f"END; RETURN nx; EXCEPTION WHEN OTHERS THEN {note('nl', ', ' + chr(39) + 'error' + chr(39) + ', SQLERRM')} RETURN nx; END; END;"
    return '\n'.join(out)


def program(name, title, sig, returns, body, names, args, start, say, hint=None, db='railway', setup='', wide=False, rows=None, finger=None, fails=False, after=None):
    """sig: the parameters; names: the variables to show; args: what the call passes."""
    fn = name.replace('sql-11-', '').replace('-', '_')
    fn, call = (title[1], title[1] + f'({args})') if isinstance(title, tuple) else (fn, f'{fn}({args})')
    title = title[0] if isinstance(title, tuple) else title
    make = lambda f, r, b: f'CREATE FUNCTION {f}({sig}) RETURNS {r} LANGUAGE plpgsql AS $nx$\n{b}\n$nx$;'
    setups = [setup, make(fn, returns, body), make(fn + '_noted', 'jsonb', noted(body, names))]
    real = f'SELECT * FROM {fn}({args})'
    if fails:
        setups.append(f"CREATE FUNCTION {fn}_error() RETURNS text LANGUAGE plpgsql AS $nx$ BEGIN PERFORM * FROM {fn}({args}); RETURN 'no error'; EXCEPTION WHEN OTHERS THEN RETURN SQLERRM; END $nx$;")
        real = f'SELECT {fn}_error()'
    asks = {'notes': f'SELECT {fn}_noted({args})'}
    if rows:
        asks['rows'] = rows
    asks['real'] = real
    if after:
        asks['after'] = after[1]
    data = {'db': db, 'setup': '\n'.join(s for s in setups if s), 'asks': asks, 'program': body, 'vars': names, 'call': call, 'start': start, 'say': say}
    if finger:
        data['finger'] = finger
    if after:
        data['after'] = after[0]
    FIGURES[name] = {'kind': 'sql', 'view': 'engine/program', 'title': title, **({'hint': hint} if hint else {}), **({'wide': True} if wide else {}), 'data': data}


# ------------------------------------------------------------------ the programs

program('sql-11-refund', ('What comes back for a cancelled ticket?', 'refund'), 'paid integer, hours integer', 'integer', '''\
DECLARE
  fee integer;
BEGIN
  IF hours >= 48 THEN
    fee := 60;
  ELSIF hours >= 12 THEN
    fee := paid / 4;
  ELSE
    fee := paid;
  END IF;
  RETURN paid - fee;
END;''', ['paid', 'hours', 'fee'], '1180, 20',
        'Zoya paid ₹1180 and cancels 20 hours before the train leaves. fee has no value yet: NULL.',
        {'4-': ['Is it 48 hours or more?', 'hours is {hours}. No, so the next line is left out.'],
         '6+': ['Is it 12 hours or more?', 'Yes. This branch is taken, and nothing after it is asked any more.'],
         '7': ['A quarter is kept', '1180 / 4 is {fee}. The ELSE branch is not looked at.'],
         '11': ['The answer goes back', 'The function ends here. The call is replaced by this one value.']},
        hint='The light jumps over lines. Follow the conditions.', wide=True)

program('sql-11-ex-loop', ('A cancelled ticket every day', 'refunds'), 'n integer', 'integer', '''\
DECLARE
  total integer := 0;
BEGIN
  FOR i IN 1..n LOOP
    total := total + 100 * i;
  END LOOP;
  RETURN total;
END;''', ['n', 'total'], '3',
        'On day i the counter pays back i times ₹100. How much is it after 3 days?',
        {'4': ['Once more round the loop', 'The loop counts by itself. i does not have to be declared.'],
         '5': ['Add this day', 'total is now {total}.'],
         '7': ['The loop has ended', 'After i = 3 the program goes on below END LOOP.']})


REFUND = FIGURES['sql-11-refund']['data']['program']
program('sql-11-ex-null', ('The hours are not known', 'refund'), 'paid integer, hours integer', 'integer', REFUND, ['paid', 'hours', 'fee'], '1180, NULL',
        'Nobody filled in when the train leaves, so hours is NULL. Which branch is taken?',
        {'4-': ['NULL >= 48', 'Not known. IF goes on only when the condition is true.'],
         '6-': ['NULL >= 12', 'Not known either.'],
         '9': ['ELSE takes everything else', 'Also what is not known. The whole fare is kept.'],
         '11': ['Nothing is paid back', 'The program answers with full confidence. Nobody told it that a value was missing.']})

program('sql-11-ex-query', ('RETURN QUERY does not leave', 'ways_to'), 'c text', 'SETOF text', """\
BEGIN
  RETURN QUERY SELECT t.name AS value FROM train t JOIN station s ON s.code = t.to_code WHERE s.city = c ORDER BY t.train_no;
  RETURN NEXT 'Bus from Delhi';
  RETURN;
END;""", ['c'], "'Ahmedabad'",
        'The function shall give all ways to a city: the trains from the table, and a bus.',
        {'2': ['The rows of a query', 'They are laid into the result. The program goes on.'],
         '3': ['One more row', 'RETURN NEXT adds a single row, and goes on as well.'],
         '4': ['Now it ends', 'RETURN without a value. The caller gets all rows that were collected.']})

program('sql-11-raise', ('A seat that does not exist', 'take_seat'), 't integer, d date', 'integer', """\
DECLARE
  free integer;
BEGIN
  SELECT seats_left INTO free FROM run WHERE train_no = t AND day = d;
  IF free = 0 THEN
    RAISE EXCEPTION 'no seat left on %', d;
  END IF;
  UPDATE run SET seats_left = free - 1 WHERE train_no = t AND day = d;
  RETURN free - 1;
END;""", ['t', 'd', 'free'], "29101, '2027-01-15'",
        'Somebody wants a seat in train 29101 on 15 January.',
        {'4': ['Read the free seats', 'SELECT … INTO puts the answer into the variable: {free}.'],
         '5+': ['Is there none left?', 'True. The branch is taken.'],
         '6!': ['The function stops here', 'RAISE EXCEPTION ends the program. No value comes back, the UPDATE is never reached, and the caller gets this error.']},
        hint='Two lines are never reached.', wide=True, fails=True)

program('sql-11-ex-caught', ('The error is caught', 'book'), 'p integer, s text', 'text', """\
BEGIN
  INSERT INTO booking VALUES (4120, p, 29101, '2027-01-15', s, 'CNF');
  RETURN 'booked';
EXCEPTION
  WHEN unique_violation THEN
    RETURN 'seat is taken';
END;""", ['p', 's'], "3, 'C1-12'",
        'Meera wants seat C1-12 on 15 January. Asha has it already, and a UNIQUE constraint knows that.',
        {'2!': ['The INSERT is refused', 'The table says no. The program jumps to EXCEPTION, over the RETURN.'],
         '5': ['Is this error expected?', 'unique_violation is the name of it. Another error would go through to the caller.'],
         '6': ['An answer instead of an error', 'The caller gets a text that can be shown to Meera.']})

CURSOR_ROWS = 'SELECT pnr, amount FROM payment JOIN booking USING (pnr) WHERE pid = 3 ORDER BY pnr'
program('sql-11-cursor', ('A finger on one row', 'meera_paid'), '', 'integer', """\
DECLARE
  c CURSOR FOR SELECT pnr, amount FROM payment JOIN booking USING (pnr) WHERE pid = 3 ORDER BY pnr;
  p integer;
  a integer;
  total integer := 0;
BEGIN
  OPEN c;
  LOOP
    FETCH c INTO p, a;
    EXIT WHEN NOT FOUND;
    total := total + a;
  END LOOP;
  CLOSE c;
  RETURN total;
END;""", ['p', 'a', 'total'], '',
        'What has Meera paid in all? The program looks at her payments one by one.',
        {'7': ['Open the cursor', 'The query starts. The finger stands above the first row.'],
         '9': ['Next row', 'The finger moves down, and the row goes into p and a.'],
         '9#3': ['Next row? There is none', 'FETCH finds nothing. p and a become NULL, and FOUND becomes false.'],
         '10-': ['Was there no row?', 'There was one, so the loop goes on.'],
         '10+': ['Was there no row?', 'Right, there was none. EXIT leaves the loop.'],
         '11': ['Add it', 'total is now {total}.'],
         '13': ['Close the cursor', 'The query is no longer needed.'],
         '14': ['The answer', 'SELECT sum(amount) gives the same number, without a program.']},
        hint='Twelve steps for two rows. sum() needs one line.', wide=True, rows=CURSOR_ROWS, finger={'var': 'p', 'name': 'the query of c'})

program('sql-11-ex-for', ('Pay back while the money lasts', 'pay_back'), 'box integer', 'integer', """\
DECLARE
  p integer;
  a integer;
BEGIN
  FOR p, a IN SELECT pnr, amount FROM payment WHERE pnr IN (4102, 4104, 4107) ORDER BY pnr LOOP
    IF a <= box THEN
      box := box - a;
    END IF;
  END LOOP;
  RETURN box;
END;""", ['p', 'a', 'box'], '1000',
        'Three refunds are waiting, and ₹1000 is in the box. Whoever cannot be paid is skipped.',
        {'5': ['The next refund', 'FOR opens the query, fetches, and stops by itself after the last row.'],
         '6+': ['Is there enough?', '₹{a} from ₹{box}: yes.'],
         '6-': ['Is there enough?', '₹{a} from ₹{box}: no. Go on with the next one.'],
         '7': ['Pay it', '₹{box} is left. The next decision depends on this number.'],
         '10': ['What is left', 'Each row needs the result of the rows before it. This is a good reason for a loop.']},
        rows='SELECT pnr, amount FROM payment WHERE pnr IN (4102, 4104, 4107) ORDER BY pnr', finger={'var': 'p', 'name': 'refunds'})


program('sql-11-ex-undone', ('What the inner block leaves behind', 'try_it'), '', 'integer', """\
DECLARE
  n integer := 0;
BEGIN
  INSERT INTO note (what) VALUES ('before');
  BEGIN
    n := n + 1;
    INSERT INTO note (what) VALUES ('inside');
    PERFORM 1 / 0;
  EXCEPTION
    WHEN division_by_zero THEN
      n := n + 10;
  END;
  INSERT INTO note (what) VALUES ('after');
  RETURN n;
END;""", ['n'], '',
        'A block inside a block. The inner one fails after it has changed a variable and a table.',
        {'4': ['Write “before”', 'This is the outer block.'],
         '6': ['The variable changes', 'n is {n}.'],
         '7': ['Write “inside”', 'The row is in the table, for now.'],
         '8!': ['The error', 'All that the inner block wrote to tables is taken back. Variables keep their value.'],
         '10': ['Caught', 'The transaction is healthy, so the program can go on.'],
         '11': ['Repair', 'n was 1 and is now {n}.'],
         '13': ['Write “after”', 'The outer block goes on as if nothing had happened.'],
         '14': ['What is left', '“before” and “after” are in the table, “inside” is not. But n remembers the inner block.']},
        db='empty', setup='CREATE TABLE note (id integer GENERATED ALWAYS AS IDENTITY, what text);', after=('note', 'SELECT what FROM note GROUP BY what ORDER BY min(id)'))


def main():
    if '--write' not in sys.argv:
        stale = [n for n, f in FIGURES.items() if not os.path.exists(p := os.path.join(MACHINES, n + '.json')) or open(p).read() != text(f)]
        print(f'{len(FIGURES)} programs, {"all written" if not stale else "run it with --write: " + ", ".join(stale)}')
        return bool(stale)
    for n, f in FIGURES.items():
        for t, w in f['data']['say'].values():
            assert len(t) <= 60 and len(w) <= 260, (n, t)
        open(os.path.join(MACHINES, n + '.json'), 'w').write(text(f))
    print(f'{len(FIGURES)} programs written')


text = lambda f: json.dumps(f, ensure_ascii=False, indent=1) + '\n'
if __name__ == '__main__':
    sys.exit(main())
