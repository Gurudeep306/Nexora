/* Written by scripts/gate-notes/sql-course-map.mjs from course.ts. Do not edit. */
import type { Rows } from '../../sql/lens/trace.ts'

export const ANSWERS: Record<string, Rows> = {
  'first-queries': {"cols":["code","name","city"],"rows":[["NDLS","New Delhi","Delhi"],["JP","Jaipur Junction","Jaipur"],["ADI","Ahmedabad Junction","Ahmedabad"],["MMCT","Mumbai Central","Mumbai"],["BPL","Bhopal Junction","Bhopal"]]},
  'choosing-rows': {"cols":["pnr","train_no","day"],"rows":[["4109","29205","2027-01-16"],["4111","29101","2027-01-15"]]},
  'working-with-values': {"cols":["name","phone"],"rows":[["Meera Nair","90000 11003"],["Imran Khan","not given"],["Divya Rao","90000 11005"]]},
  'joining-tables': {"cols":["name","train_no"],"rows":[["Divya Rao","29205"],["Ravi Kumar","29101"]]},
  'groups-and-totals': {"cols":["train_no","bookings"],"rows":[["29101","4"],["29205","3"],["29311","2"],["29417","2"],["29102","1"],["29206","1"]]},
  'queries-inside-queries': {"cols":["name"],"rows":[["Zoya Sheikh"]]},
  'window-functions': {"cols":["pay_id","amount","so_far"],"rows":[["1","540","540"],["2","1180","1720"],["3","2150","3870"],["4","540","4410"],["5","1180","5590"]]},
  'recursive-queries': {"cols":["code"],"rows":[["MMCT"],["ADI"],["NDLS"],["JP"]]},
  'making-and-changing-tables': {"cols":["ERROR"],"rows":[["insert or update on table \"meal\" violates foreign key constraint \"meal_pnr_fkey\""]]},
  'transactions-in-sql': {"cols":["day","seats_left"],"rows":[["2027-01-20","0"],["2027-01-21","2"]]},
  'programs-in-the-database': {"cols":["fare_of"],"rows":[["1490"]]},
  'fast-queries': {"cols":["QUERY PLAN"],"rows":[["Seq Scan on booking"],["  Filter: (pnr = 4105)"]]},
  'interview-patterns': {"cols":["method","amount","pnr"],"rows":[["Card","2150","4103"],["Cash","540","4104"],["UPI","1490","4110"]]},
  'other-databases': {"cols":["train_no","classes"],"rows":[["29417","[\"2A\", \"3A\"]"]]},
  'mastery': {"cols":["name"],"rows":[["Asha Verma"],["Divya Rao"]]},
}
