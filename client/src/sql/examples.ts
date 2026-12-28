/* Queries to begin with on the SQL editor's page, from one table to a recursion. */
export const EXAMPLES: Record<string, { name: string; sql: string }[]> = {
  college: [
    { name: 'Filter and sort', sql: "SELECT name, cgpa\nFROM student\nWHERE dept_id = 'CS'\nORDER BY cgpa DESC;" },
    { name: 'Join three tables', sql: 'SELECT s.name, c.title, e.marks\nFROM student s\nJOIN enrolled e ON e.roll = s.roll\nJOIN course c ON c.course_id = e.course_id\nWHERE e.marks >= 80\nORDER BY e.marks DESC;' },
    { name: 'Who has no partner? (LEFT JOIN)', sql: 'SELECT d.name, s.name AS student\nFROM department d\nLEFT JOIN student s ON s.dept_id = d.dept_id;' },
    { name: 'Groups and HAVING', sql: 'SELECT dept_id, count(*) AS students, max(cgpa) AS best\nFROM student\nGROUP BY dept_id\nHAVING count(*) > 1;' },
    { name: 'Above the average (subquery)', sql: 'SELECT name, cgpa\nFROM student\nWHERE cgpa > (SELECT avg(cgpa) FROM student);' },
    { name: 'Rank inside each department (window)', sql: 'SELECT name, dept_id, cgpa,\n       rank() OVER (PARTITION BY dept_id ORDER BY cgpa DESC) AS place\nFROM student;' },
    { name: 'Every course needed before C6 (recursion)', sql: "WITH RECURSIVE need(id) AS (\n  SELECT needs_id FROM prereq WHERE course_id = 'C6'\n  UNION\n  SELECT p.needs_id FROM prereq p JOIN need n ON p.course_id = n.id\n)\nSELECT id FROM need;" },
  ],
  company: [
    { name: 'Who earns more than the manager?', sql: 'SELECT e.name, e.salary, m.name AS manager\nFROM emp e\nJOIN emp m ON m.emp_id = e.manager_id\nWHERE e.salary > m.salary;' },
    { name: 'The second highest salary', sql: 'SELECT max(salary) AS second\nFROM emp\nWHERE salary < (SELECT max(salary) FROM emp);' },
    { name: 'Best paid of each department', sql: 'SELECT name, dept_id, salary\nFROM (\n  SELECT name, dept_id, salary,\n         dense_rank() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS place\n  FROM emp\n) t\nWHERE place = 1;' },
    { name: 'Departments without employees', sql: 'SELECT d.name\nFROM dept d\nWHERE NOT EXISTS (\n  SELECT 1 FROM emp e WHERE e.dept_id = d.dept_id\n);' },
    { name: 'Everybody under Anita (recursion)', sql: 'WITH RECURSIVE under AS (\n  SELECT emp_id, name, 0 AS level FROM emp WHERE emp_id = 1\n  UNION ALL\n  SELECT e.emp_id, e.name, u.level + 1\n  FROM emp e JOIN under u ON e.manager_id = u.emp_id\n)\nSELECT * FROM under;' },
  ],
  shop: [
    { name: 'What did each order cost?', sql: 'SELECT i.order_id, sum(i.qty * p.price) AS total\nFROM item i\nJOIN product p ON p.product_id = i.product_id\nGROUP BY i.order_id\nORDER BY total DESC;' },
    { name: 'Customers who never ordered', sql: 'SELECT c.name\nFROM customer c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;' },
    { name: 'Orders so far (running count)', sql: 'SELECT order_id, ordered,\n       count(*) OVER (ORDER BY ordered) AS so_far\nFROM orders;' },
    { name: 'Days since the last order', sql: 'SELECT customer_id, ordered,\n       ordered - lag(ordered) OVER (PARTITION BY customer_id ORDER BY ordered) AS days\nFROM orders;' },
  ],
}
