-- College
-- Departments, teachers, students, courses and marks. Some facts are missing on purpose.
CREATE TABLE department (
  dept_id  text PRIMARY KEY,
  name     text NOT NULL UNIQUE,
  building text NOT NULL
);
CREATE TABLE teacher (
  teacher_id text PRIMARY KEY,
  name       text NOT NULL,
  dept_id    text NOT NULL REFERENCES department,
  salary     integer NOT NULL CHECK (salary > 0),
  head_id    text REFERENCES teacher
);
CREATE TABLE student (
  roll    integer PRIMARY KEY,
  name    text NOT NULL,
  dept_id text REFERENCES department,
  year    integer NOT NULL CHECK (year BETWEEN 1 AND 4),
  cgpa    numeric(3, 1) CHECK (cgpa BETWEEN 0 AND 10)
);
CREATE TABLE course (
  course_id  text PRIMARY KEY,
  title      text NOT NULL,
  dept_id    text NOT NULL REFERENCES department,
  credits    integer NOT NULL,
  teacher_id text REFERENCES teacher
);
CREATE TABLE enrolled (
  roll      integer REFERENCES student,
  course_id text REFERENCES course,
  marks     integer CHECK (marks BETWEEN 0 AND 100),
  PRIMARY KEY (roll, course_id)
);
CREATE TABLE prereq (
  course_id text REFERENCES course,
  needs_id  text REFERENCES course,
  PRIMARY KEY (course_id, needs_id)
);
INSERT INTO department VALUES
  ('CS', 'Computer Science', 'Block A'), ('EE', 'Electrical', 'Block B'),
  ('ME', 'Mechanical', 'Block C'), ('CH', 'Chemistry', 'Block D');
INSERT INTO teacher VALUES
  ('T1', 'Meera', 'CS', 90000, NULL), ('T2', 'Arun', 'CS', 70000, 'T1'), ('T3', 'Leela', 'EE', 80000, NULL),
  ('T4', 'John', 'ME', 60000, NULL), ('T5', 'Kabir', 'CS', 70000, 'T1');
INSERT INTO student VALUES
  (1, 'Asha', 'CS', 2, 9.1), (2, 'Ravi', 'CS', 2, 8.2), (3, 'Nisha', 'EE', 3, 8.2), (4, 'Omar', 'ME', 1, 6.9),
  (5, 'Divya', 'CS', 3, 9.4), (6, 'Kiran', 'EE', 2, 7.5), (7, 'Ravi', 'ME', 3, 7.1), (8, 'Zoya', NULL, 1, 8.8);
INSERT INTO course VALUES
  ('C1', 'Databases', 'CS', 4, 'T1'), ('C2', 'Networks', 'CS', 3, 'T2'), ('C3', 'Algorithms', 'CS', 4, 'T1'),
  ('C4', 'Circuits', 'EE', 3, 'T3'), ('C5', 'Machines', 'ME', 3, 'T4'), ('C6', 'Robotics', 'ME', 2, NULL);
INSERT INTO enrolled VALUES
  (1, 'C1', 88), (1, 'C2', 75), (1, 'C3', 91), (2, 'C1', 64), (2, 'C3', NULL), (3, 'C1', 71),
  (3, 'C4', 82), (4, 'C5', 55), (5, 'C1', 95), (5, 'C2', 89), (5, 'C3', 90), (6, 'C4', 67);
INSERT INTO prereq VALUES ('C1', 'C3'), ('C2', 'C3'), ('C5', 'C4'), ('C6', 'C5');
