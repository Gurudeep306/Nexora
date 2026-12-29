-- Company
-- Employees with managers and equal salaries: the tables most interview questions use.
CREATE TABLE dept (
  dept_id  integer PRIMARY KEY,
  name     text NOT NULL,
  city     text NOT NULL
);
CREATE TABLE emp (
  emp_id     integer PRIMARY KEY,
  name       text NOT NULL,
  dept_id    integer REFERENCES dept,
  manager_id integer REFERENCES emp,
  salary     integer NOT NULL,
  hired      date NOT NULL
);
CREATE TABLE project (
  project_id integer PRIMARY KEY,
  name       text NOT NULL,
  dept_id    integer REFERENCES dept
);
CREATE TABLE works_on (
  emp_id     integer REFERENCES emp,
  project_id integer REFERENCES project,
  hours      integer NOT NULL,
  PRIMARY KEY (emp_id, project_id)
);
INSERT INTO dept VALUES (10, 'Engineering', 'Pune'), (20, 'Sales', 'Mumbai'), (30, 'Support', 'Pune'), (40, 'Legal', 'Delhi');
INSERT INTO emp VALUES
  (1, 'Anita', 10, NULL, 250000, '2015-04-01'), (2, 'Bala', 10, 1, 180000, '2017-07-15'), (3, 'Chitra', 20, 1, 160000, '2016-01-10'),
  (4, 'Dev', 10, 2, 120000, '2019-06-01'), (5, 'Esha', 10, 2, 120000, '2020-02-20'), (6, 'Farhan', 20, 3, 90000, '2018-11-05'),
  (7, 'Gita', 20, 3, 170000, '2021-03-12'), (8, 'Hari', 30, 1, 80000, '2019-06-01'), (9, 'Isha', 30, 8, 60000, '2022-08-30'),
  (10, 'Jai', NULL, 1, 75000, '2023-01-02');
INSERT INTO project VALUES (100, 'Search', 10), (101, 'Payments', 10), (102, 'Launch', 20), (103, 'Archive', NULL);
INSERT INTO works_on VALUES
  (2, 100, 20), (4, 100, 30), (5, 100, 25), (2, 101, 15), (4, 101, 10), (3, 102, 20), (6, 102, 35), (7, 102, 30), (8, 101, 5);
