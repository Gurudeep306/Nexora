-- Train bookings
-- The database of the DBMS course: five stations, six trains, their seats and runs, eight passengers, their bookings and payments. The trains are made up.
CREATE TABLE station (
  code text PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL
);
CREATE TABLE train (
  train_no  integer PRIMARY KEY,
  name      text NOT NULL,
  from_code text NOT NULL REFERENCES station,
  to_code   text NOT NULL REFERENCES station,
  departs   time NOT NULL,
  return_no integer REFERENCES train,
  CHECK (from_code <> to_code)
);
CREATE TABLE fare (
  train_no integer REFERENCES train,
  class    text CHECK (class IN ('SL', '3A', '2A', 'CC')),
  amount   integer NOT NULL CHECK (amount > 0),
  PRIMARY KEY (train_no, class)
);
CREATE TABLE seat (
  train_no integer REFERENCES train ON DELETE CASCADE,
  seat_no  text,
  class    text NOT NULL,
  PRIMARY KEY (train_no, seat_no),
  FOREIGN KEY (train_no, class) REFERENCES fare
);
CREATE TABLE run (
  train_no   integer REFERENCES train,
  day        date,
  seats_left integer NOT NULL CHECK (seats_left >= 0),
  PRIMARY KEY (train_no, day)
);
CREATE TABLE passenger (
  pid   integer PRIMARY KEY,
  name  text NOT NULL,
  phone text UNIQUE,
  city  text NOT NULL
);
CREATE TABLE booking (
  pnr      integer PRIMARY KEY,
  pid      integer NOT NULL REFERENCES passenger,
  train_no integer NOT NULL,
  day      date NOT NULL,
  seat_no  text,
  status   text NOT NULL CHECK (status IN ('CNF', 'WL', 'CAN')),
  FOREIGN KEY (train_no, day) REFERENCES run,
  FOREIGN KEY (train_no, seat_no) REFERENCES seat,
  UNIQUE (train_no, day, seat_no),
  CHECK ((status = 'CNF') = (seat_no IS NOT NULL))
);
CREATE TABLE payment (
  pay_id integer PRIMARY KEY,
  pnr    integer NOT NULL REFERENCES booking,
  amount integer NOT NULL,
  method text NOT NULL CHECK (method IN ('UPI', 'Card', 'Cash'))
);
INSERT INTO station VALUES
  ('NDLS', 'New Delhi', 'Delhi'), ('JP', 'Jaipur Junction', 'Jaipur'), ('ADI', 'Ahmedabad Junction', 'Ahmedabad'),
  ('MMCT', 'Mumbai Central', 'Mumbai'), ('BPL', 'Bhopal Junction', 'Bhopal');
INSERT INTO train VALUES
  (29101, 'Aravalli Express', 'NDLS', 'JP', '06:10', NULL), (29102, 'Aravalli Express', 'JP', 'NDLS', '17:45', 29101),
  (29205, 'Sabarmati Mail', 'NDLS', 'ADI', '19:55', NULL), (29206, 'Sabarmati Mail', 'ADI', 'NDLS', '18:30', 29205),
  (29311, 'Konkan Superfast', 'MMCT', 'ADI', '13:05', NULL), (29417, 'Western Night', 'NDLS', 'MMCT', '16:25', NULL);
UPDATE train SET return_no = 29102 WHERE train_no = 29101;
UPDATE train SET return_no = 29206 WHERE train_no = 29205;
INSERT INTO fare VALUES
  (29101, 'CC', 540), (29102, 'CC', 540), (29205, '3A', 1180), (29206, '3A', 1180), (29311, 'SL', 310),
  (29417, '2A', 2150), (29417, '3A', 1490);
INSERT INTO seat VALUES
  (29101, 'C1-12', 'CC'), (29101, 'C1-13', 'CC'), (29102, 'C1-12', 'CC'), (29102, 'C1-13', 'CC'),
  (29205, 'B2-17', '3A'), (29205, 'B2-18', '3A'), (29206, 'B2-17', '3A'), (29206, 'B2-18', '3A'),
  (29311, 'S3-41', 'SL'), (29311, 'S3-42', 'SL'), (29417, 'A1-5', '2A'), (29417, 'B1-9', '3A');
INSERT INTO run VALUES
  (29101, '2027-01-15', 0), (29101, '2027-01-16', 1), (29102, '2027-01-17', 1), (29205, '2027-01-16', 0),
  (29206, '2027-01-18', 1), (29311, '2027-01-16', 1), (29417, '2027-01-20', 0), (29417, '2027-01-21', 2);
INSERT INTO passenger VALUES
  (1, 'Asha Verma', '90000 11001', 'Delhi'), (2, 'Ravi Kumar', '90000 11002', 'Jaipur'), (3, 'Meera Nair', '90000 11003', 'Mumbai'),
  (4, 'Imran Khan', NULL, 'Mumbai'), (5, 'Divya Rao', '90000 11005', 'Delhi'), (6, 'Ravi Kumar', '90000 11006', 'Delhi'),
  (7, 'John Mathew', '90000 11007', 'Jaipur'), (8, 'Zoya Sheikh', '90000 11008', 'Ahmedabad');
INSERT INTO booking VALUES
  (4101, 1, 29101, '2027-01-15', 'C1-12', 'CNF'), (4102, 1, 29205, '2027-01-16', 'B2-17', 'CNF'), (4103, 1, 29417, '2027-01-20', 'A1-5', 'CNF'),
  (4104, 2, 29101, '2027-01-15', 'C1-13', 'CNF'), (4105, 3, 29205, '2027-01-16', 'B2-18', 'CNF'), (4106, 3, 29206, '2027-01-18', 'B2-17', 'CNF'),
  (4107, 4, 29311, '2027-01-16', 'S3-41', 'CNF'), (4108, 5, 29101, '2027-01-16', 'C1-12', 'CNF'), (4109, 5, 29205, '2027-01-16', NULL, 'WL'),
  (4110, 5, 29417, '2027-01-20', 'B1-9', 'CNF'), (4111, 6, 29101, '2027-01-15', NULL, 'WL'), (4112, 7, 29102, '2027-01-17', 'C1-12', 'CNF'),
  (4113, 2, 29311, '2027-01-16', NULL, 'CAN');
INSERT INTO payment VALUES
  (1, 4101, 540, 'UPI'), (2, 4102, 1180, 'UPI'), (3, 4103, 2150, 'Card'), (4, 4104, 540, 'Cash'), (5, 4105, 1180, 'Card'),
  (6, 4106, 1180, 'UPI'), (7, 4107, 310, 'Cash'), (8, 4108, 540, 'UPI'), (9, 4110, 1490, 'UPI'), (10, 4111, 540, 'UPI'),
  (11, 4112, 540, 'Card'), (12, 4113, 310, 'UPI'), (13, 4113, -310, 'UPI');
