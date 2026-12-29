-- Two busy years
-- 24,000 bookings of 4000 passengers on 12 trains: enough rows for a plan to matter. Nothing is random, so every plan can be repeated.
CREATE TABLE train (
  train_no integer PRIMARY KEY,
  name     text NOT NULL,
  from_city text NOT NULL,
  to_city   text NOT NULL
);
CREATE TABLE passenger (
  pid   integer PRIMARY KEY,
  name  text NOT NULL,
  email text NOT NULL,
  city  text NOT NULL
);
CREATE TABLE booking (
  pnr       integer PRIMARY KEY,
  pid       integer NOT NULL REFERENCES passenger,
  train_no  integer NOT NULL REFERENCES train,
  day       date NOT NULL,
  status    text NOT NULL CHECK (status IN ('CNF', 'WL', 'CAN')),
  amount    integer NOT NULL,
  booked_at timestamp NOT NULL
);
INSERT INTO train VALUES
  (29101, 'Aravalli Express', 'Delhi', 'Jaipur'), (29102, 'Aravalli Express', 'Jaipur', 'Delhi'),
  (29205, 'Sabarmati Mail', 'Delhi', 'Ahmedabad'), (29206, 'Sabarmati Mail', 'Ahmedabad', 'Delhi'),
  (29311, 'Konkan Superfast', 'Mumbai', 'Bhopal'), (29312, 'Konkan Superfast', 'Bhopal', 'Mumbai'),
  (29417, 'Western Night', 'Delhi', 'Mumbai'), (29418, 'Western Night', 'Mumbai', 'Delhi'),
  (29523, 'Malwa Passenger', 'Bhopal', 'Delhi'), (29524, 'Malwa Passenger', 'Delhi', 'Bhopal'),
  (29631, 'Pink City Link', 'Jaipur', 'Ahmedabad'), (29632, 'Pink City Link', 'Ahmedabad', 'Jaipur');
INSERT INTO passenger
SELECT n, f || ' ' || l, CASE WHEN n % 7 = 0 THEN f || '.' || l ELSE lower(f || '.' || l) END || n || '@mail.example',
       (ARRAY['Delhi', 'Mumbai', 'Jaipur', 'Ahmedabad', 'Bhopal'])[1 + n * 3 % 5]
FROM (SELECT n,
        (ARRAY['Asha', 'Ravi', 'Meera', 'Imran', 'Divya', 'John', 'Zoya', 'Kabir', 'Nisha', 'Omar', 'Priya', 'Arjun', 'Sara', 'Vikram', 'Leela', 'Farah', 'Anil', 'Tara', 'Joseph', 'Kiran'])[1 + n % 20] AS f,
        (ARRAY['Verma', 'Kumar', 'Nair', 'Khan', 'Rao', 'Mathew', 'Sheikh', 'Das', 'Iyer', 'Patel', 'Singh', 'Reddy', 'Bose', 'Joshi', 'Menon', 'Ali', 'Gupta', 'Shah', 'Pillai', 'Mehta', 'Kapoor'])[1 + n / 20 % 21] AS l
      FROM generate_series(1, 4000) n) x;
INSERT INTO booking
SELECT n, 1 + n::bigint * 7919 % 4000, t.no, (at + (1 + n * 37 % 30) * interval '1 day')::date,
       CASE WHEN n % 50 = 0 THEN 'WL' WHEN n % 25 = 1 THEN 'CAN' ELSE 'CNF' END,
       300 + n * 53 % 190 * 10, at
FROM (SELECT n, timestamp '2025-01-01 06:00' + n * interval '43 minutes' AS at, 1 + n * 5 % 12 AS k FROM generate_series(1, 24000) n) x
JOIN (SELECT row_number() OVER (ORDER BY train_no) AS k, train_no AS no FROM train) t USING (k)
ORDER BY n;
-- The plan of a query as rows. `off` names ways the planner may not take ('hashjoin nestloop'). It runs twice, so that the first reading of fresh pages is not counted.
CREATE FUNCTION look(q text, off text DEFAULT '') RETURNS TABLE (id text, node text, on_table text, by text, cond text, guess bigint, came numeric, runs bigint, removed bigint, pages bigint, extra text) LANGUAGE plpgsql AS $$
DECLARE j json;
BEGIN
  PERFORM set_config('enable_' || x.n, 'off', true) FROM regexp_split_to_table(nullif(off, ''), ' ') x(n);
  EXECUTE 'EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON, TIMING OFF, SUMMARY OFF) ' || q INTO j;
  EXECUTE 'EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON, TIMING OFF, SUMMARY OFF) ' || q INTO j;
  PERFORM set_config('enable_' || x.n, 'on', true) FROM regexp_split_to_table(nullif(off, ''), ' ') x(n);
  RETURN QUERY WITH RECURSIVE t(id, p) AS (
    SELECT 'p', j -> 0 -> 'Plan'
    UNION ALL
    SELECT t.id || (k.i - 1), k.x FROM t CROSS JOIN LATERAL json_array_elements(t.p -> 'Plans') WITH ORDINALITY k(x, i))
  SELECT t.id, trim(concat_ws(' ', CASE p ->> 'Strategy' WHEN 'Hashed' THEN 'Hash' WHEN 'Sorted' THEN 'Group' END, p ->> 'Node Type', substring(p ->> 'Join Type' FROM 'Semi|Anti'))), p ->> 'Relation Name', p ->> 'Index Name',
    concat_ws(' and ', p ->> 'Index Cond', p ->> 'Hash Cond', p ->> 'Merge Cond', p ->> 'Join Filter', p ->> 'Filter', (SELECT string_agg(v, ', ') FROM json_array_elements_text(p -> 'Sort Key') v), (SELECT string_agg(v, ', ') FROM json_array_elements_text(p -> 'Group Key') v)),
    (p ->> 'Plan Rows')::numeric::bigint, (p ->> 'Actual Rows')::numeric, (p ->> 'Actual Loops')::numeric::bigint, coalesce(p ->> 'Rows Removed by Filter', p ->> 'Rows Removed by Join Filter')::numeric::bigint,
    (p ->> 'Shared Hit Blocks')::bigint + (p ->> 'Shared Read Blocks')::bigint, concat_ws(' ', p ->> 'Sort Method', p ->> 'Subplan Name', p ->> 'Heap Fetches')
  FROM t ORDER BY t.id;
END $$;
