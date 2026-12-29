/*
  One question for each chapter of the SQL course, all on the train bookings (sql/data/railway.sql). They are the
  figure on the course's own page (views/course.ts). The answers are PostgreSQL's: after a change here run
  node --experimental-strip-types scripts/gate-notes/sql-course-map.mjs, which writes course.gen.ts.
*/
export interface ChapterQuestion {
  asks: string
  sql: string
  /** The piece that this chapter teaches. */
  lit: string[]
}

export const QUESTIONS: Record<string, ChapterQuestion> = {
  'first-queries': { asks: 'Which stations are there? Name the columns and the table, and the rows come.', sql: 'SELECT code, name, city\nFROM station;', lit: ['SELECT', 'FROM'] },
  'choosing-rows': { asks: 'Who is still waiting for a seat? Each row is asked, and only a true one stays.', sql: "SELECT pnr, train_no, day\nFROM booking\nWHERE status = 'WL';", lit: ["WHERE status = 'WL'"] },
  'working-with-values': { asks: 'One phone number is missing. How does the list still look right to a person?', sql: "SELECT name,\n       coalesce(phone, 'not given') AS phone\nFROM passenger\nWHERE pid BETWEEN 3 AND 5;", lit: ["coalesce(phone, 'not given')"] },
  'joining-tables': { asks: 'A booking holds only the number of a passenger. Whose is it?', sql: "SELECT p.name, b.train_no\nFROM booking b\nJOIN passenger p ON p.pid = b.pid\nWHERE b.status = 'WL';", lit: ['JOIN passenger p ON p.pid = b.pid'] },
  'groups-and-totals': { asks: 'How many bookings does each train have? Many rows become one.', sql: 'SELECT train_no, count(*) AS bookings\nFROM booking\nGROUP BY train_no\nORDER BY bookings DESC, train_no;', lit: ['count(*)', 'GROUP BY train_no'] },
  'queries-inside-queries': { asks: 'Who has never booked? One question needs the answer of another.', sql: 'SELECT p.name\nFROM passenger p\nWHERE NOT EXISTS (\n  SELECT * FROM booking b\n  WHERE b.pid = p.pid);', lit: ['NOT EXISTS (\n  SELECT * FROM booking b\n  WHERE b.pid = p.pid)'] },
  'window-functions': { asks: 'How much had come in after each payment? Every row stays, and still sees the others.', sql: 'SELECT pay_id, amount,\n       sum(amount) OVER (ORDER BY pay_id)\n         AS so_far\nFROM payment\nORDER BY pay_id\nLIMIT 5;', lit: ['OVER (ORDER BY pay_id)'] },
  'recursive-queries': { asks: 'Where can you get to from Mumbai, however often you change trains?', sql: "WITH RECURSIVE reach AS (\n  SELECT 'MMCT' AS code\n  UNION\n  SELECT t.to_code\n  FROM reach r\n  JOIN train t ON t.from_code = r.code)\nSELECT code FROM reach;", lit: ['WITH RECURSIVE reach', 'FROM reach r'] },
  'making-and-changing-tables': { asks: 'How does a table refuse a meal for a booking that does not exist?', sql: "CREATE TABLE meal (\n  pnr  integer REFERENCES booking,\n  dish text NOT NULL);\nINSERT INTO meal VALUES (9999, 'Thali');", lit: ['REFERENCES booking'] },
  'transactions-in-sql': { asks: 'The seats are taken away, then the payment fails. How does it all become undone?', sql: 'BEGIN;\nUPDATE run SET seats_left = 0;\nROLLBACK;\nSELECT day, seats_left\nFROM run\nWHERE train_no = 29417;', lit: ['BEGIN', 'ROLLBACK'] },
  'programs-in-the-database': { asks: 'The same question again and again. Can it have a name?', sql: "CREATE FUNCTION fare_of(t integer, c text)\nRETURNS integer LANGUAGE sql\nRETURN (SELECT amount FROM fare\n        WHERE train_no = t AND class = c);\nSELECT fare_of(29417, '3A');", lit: ['CREATE FUNCTION fare_of', 'fare_of#2'] },
  'fast-queries': { asks: 'Does it read every booking, or walk straight to one? The plan says it: with 13 rows, reading them all is quicker.', sql: 'EXPLAIN (COSTS OFF)\nSELECT * FROM booking\nWHERE pnr = 4105;', lit: ['EXPLAIN'] },
  'interview-patterns': { asks: 'What is the highest payment of each kind? A favourite of interviews: the best row of a group.', sql: 'SELECT method, amount, pnr\nFROM (\n  SELECT method, amount, pnr,\n         row_number() OVER (\n           PARTITION BY method\n           ORDER BY amount DESC, pnr) AS place\n  FROM payment) t\nWHERE place = 1;', lit: ['PARTITION BY method\n           ORDER BY amount DESC, pnr', 'WHERE place = 1'] },
  'other-databases': { asks: 'An app wants all classes of a train in one value. What do JSON and other databases offer?', sql: 'SELECT train_no,\n       jsonb_agg(class ORDER BY class) AS classes\nFROM fare\nGROUP BY train_no\nHAVING count(*) > 1;', lit: ['jsonb_agg(class ORDER BY class)'] },
  mastery: { asks: 'Who has booked every train from New Delhi? By now you read this from the inside out.', sql: "SELECT p.name\nFROM passenger p\nWHERE NOT EXISTS (\n  SELECT * FROM train t\n  WHERE t.from_code = 'NDLS'\n    AND NOT EXISTS (\n      SELECT * FROM booking b\n      WHERE b.pid = p.pid\n        AND b.train_no = t.train_no));", lit: ['NOT EXISTS', 'NOT EXISTS#2'] },
}
