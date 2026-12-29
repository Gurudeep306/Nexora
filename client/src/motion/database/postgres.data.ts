/* Written by scripts/gate-notes/postgres.mjs: what PostgreSQL 19.0 answered. Do not edit by hand. */
export const POSTGRES = {
 "version": "19.0",
 "life": [
  {
   "name": "who waits",
   "sql": "SELECT name FROM passenger JOIN booking USING (pid) WHERE status = 'WL'",
   "plan": {
    "node": "Hash Join",
    "first": 1.19,
    "cost": 2.33,
    "guess": 2,
    "conds": [
     [
      "Hash Cond",
      "(passenger.pid = booking.pid)"
     ]
    ],
    "kids": [
     {
      "node": "Seq Scan",
      "table": "passenger",
      "first": 0,
      "cost": 1.08,
      "guess": 8
     },
     {
      "node": "Hash",
      "first": 1.16,
      "cost": 1.16,
      "guess": 2,
      "kids": [
       {
        "node": "Seq Scan",
        "table": "booking",
        "first": 0,
        "cost": 1.16,
        "guess": 2,
        "conds": [
         [
          "Filter",
          "(status = 'WL')"
         ]
        ]
       }
      ]
     }
    ]
   },
   "rows": [
    [
     "Divya Rao"
    ],
    [
     "Ravi Kumar"
    ]
   ]
  },
  {
   "name": "SELEC",
   "sql": "SELEC name FROM passenger",
   "error": "syntax error at or near \"SELEC\"",
   "code": "42601"
  },
  {
   "name": "nme",
   "sql": "SELECT nme FROM passenger",
   "error": "column \"nme\" does not exist",
   "code": "42703"
  },
  {
   "name": "÷ 0",
   "sql": "SELECT amount / (pnr - 4103) FROM payment",
   "plan": {
    "node": "Seq Scan",
    "table": "payment",
    "first": 0,
    "cost": 1.19,
    "guess": 13
   },
   "error": "division by zero",
   "code": "22012"
  }
 ],
 "broken": [
  {
   "sql": "SELECT name FORM passenger",
   "code": "42601",
   "error": "syntax error at or near \"passenger\""
  },
  {
   "sql": "SELECT name FROM pasenger",
   "code": "42P01",
   "error": "relation \"pasenger\" does not exist"
  },
  {
   "sql": "SELECT 100 / seats_left FROM run",
   "code": "22012",
   "error": "division by zero"
  }
 ],
 "sizes": [
  {
   "rows": 8,
   "pages": 1,
   "plan": {
    "node": "Seq Scan",
    "table": "passenger",
    "first": 0,
    "cost": 1.1,
    "guess": 1,
    "rows": 1,
    "loops": 1,
    "removed": 7,
    "conds": [
     [
      "Filter",
      "(pid = 4)"
     ]
    ],
    "pages": 1
   }
  },
  {
   "rows": 6000,
   "pages": 50,
   "plan": {
    "node": "Index Scan",
    "table": "passenger",
    "index": "passenger_pkey",
    "first": 0.28,
    "cost": 8.3,
    "guess": 1,
    "rows": 1,
    "loops": 1,
    "conds": [
     [
      "Index Cond",
      "(pid = 4)"
     ]
    ],
    "pages": 3
   }
  }
 ],
 "pages": {
  "start": {
   "lower": 76,
   "upper": 7488,
   "size": 8192,
   "slots": [
    {
     "slot": 1,
     "state": "used",
     "at": 8136,
     "bytes": 50,
     "pnr": 4101,
     "status": "CNF"
    },
    {
     "slot": 2,
     "state": "used",
     "at": 8080,
     "bytes": 50,
     "pnr": 4102,
     "status": "CNF"
    },
    {
     "slot": 3,
     "state": "used",
     "at": 8024,
     "bytes": 49,
     "pnr": 4103,
     "status": "CNF"
    },
    {
     "slot": 4,
     "state": "used",
     "at": 7968,
     "bytes": 50,
     "pnr": 4104,
     "status": "CNF"
    },
    {
     "slot": 5,
     "state": "used",
     "at": 7912,
     "bytes": 50,
     "pnr": 4105,
     "status": "CNF"
    },
    {
     "slot": 6,
     "state": "used",
     "at": 7856,
     "bytes": 50,
     "pnr": 4106,
     "status": "CNF"
    },
    {
     "slot": 7,
     "state": "used",
     "at": 7800,
     "bytes": 50,
     "pnr": 4107,
     "status": "CNF"
    },
    {
     "slot": 8,
     "state": "used",
     "at": 7744,
     "bytes": 50,
     "pnr": 4108,
     "status": "CNF"
    },
    {
     "slot": 9,
     "state": "used",
     "at": 7696,
     "bytes": 43,
     "pnr": 4109,
     "status": "WL"
    },
    {
     "slot": 10,
     "state": "used",
     "at": 7640,
     "bytes": 49,
     "pnr": 4110,
     "status": "CNF"
    },
    {
     "slot": 11,
     "state": "used",
     "at": 7592,
     "bytes": 43,
     "pnr": 4111,
     "status": "WL"
    },
    {
     "slot": 12,
     "state": "used",
     "at": 7536,
     "bytes": 50,
     "pnr": 4112,
     "status": "CNF"
    },
    {
     "slot": 13,
     "state": "used",
     "at": 7488,
     "bytes": 44,
     "pnr": 4113,
     "status": "CAN"
    }
   ]
  },
  "change": {
   "lower": 80,
   "upper": 7440,
   "size": 8192,
   "slots": [
    {
     "slot": 1,
     "state": "used",
     "at": 8136,
     "bytes": 50,
     "pnr": 4101,
     "status": "CNF"
    },
    {
     "slot": 2,
     "state": "used",
     "at": 8080,
     "bytes": 50,
     "next": 14
    },
    {
     "slot": 3,
     "state": "used",
     "at": 8024,
     "bytes": 49,
     "pnr": 4103,
     "status": "CNF"
    },
    {
     "slot": 4,
     "state": "used",
     "at": 7968,
     "bytes": 50,
     "pnr": 4104,
     "status": "CNF"
    },
    {
     "slot": 5,
     "state": "used",
     "at": 7912,
     "bytes": 50,
     "pnr": 4105,
     "status": "CNF"
    },
    {
     "slot": 6,
     "state": "used",
     "at": 7856,
     "bytes": 50,
     "pnr": 4106,
     "status": "CNF"
    },
    {
     "slot": 7,
     "state": "used",
     "at": 7800,
     "bytes": 50,
     "pnr": 4107,
     "status": "CNF"
    },
    {
     "slot": 8,
     "state": "used",
     "at": 7744,
     "bytes": 50,
     "pnr": 4108,
     "status": "CNF"
    },
    {
     "slot": 9,
     "state": "used",
     "at": 7696,
     "bytes": 43,
     "pnr": 4109,
     "status": "WL"
    },
    {
     "slot": 10,
     "state": "used",
     "at": 7640,
     "bytes": 49,
     "pnr": 4110,
     "status": "CNF"
    },
    {
     "slot": 11,
     "state": "used",
     "at": 7592,
     "bytes": 43,
     "pnr": 4111,
     "status": "WL"
    },
    {
     "slot": 12,
     "state": "used",
     "at": 7536,
     "bytes": 50,
     "pnr": 4112,
     "status": "CNF"
    },
    {
     "slot": 13,
     "state": "used",
     "at": 7488,
     "bytes": 44,
     "pnr": 4113,
     "status": "CAN"
    },
    {
     "slot": 14,
     "state": "used",
     "at": 7440,
     "bytes": 44,
     "pnr": 4102,
     "status": "CAN"
    }
   ]
  },
  "clean": {
   "lower": 80,
   "upper": 7496,
   "size": 8192,
   "slots": [
    {
     "slot": 1,
     "state": "used",
     "at": 8136,
     "bytes": 50,
     "pnr": 4101,
     "status": "CNF"
    },
    {
     "slot": 2,
     "state": "unused",
     "at": 0,
     "bytes": 0
    },
    {
     "slot": 3,
     "state": "used",
     "at": 8080,
     "bytes": 49,
     "pnr": 4103,
     "status": "CNF"
    },
    {
     "slot": 4,
     "state": "used",
     "at": 8024,
     "bytes": 50,
     "pnr": 4104,
     "status": "CNF"
    },
    {
     "slot": 5,
     "state": "used",
     "at": 7968,
     "bytes": 50,
     "pnr": 4105,
     "status": "CNF"
    },
    {
     "slot": 6,
     "state": "used",
     "at": 7912,
     "bytes": 50,
     "pnr": 4106,
     "status": "CNF"
    },
    {
     "slot": 7,
     "state": "used",
     "at": 7856,
     "bytes": 50,
     "pnr": 4107,
     "status": "CNF"
    },
    {
     "slot": 8,
     "state": "used",
     "at": 7800,
     "bytes": 50,
     "pnr": 4108,
     "status": "CNF"
    },
    {
     "slot": 9,
     "state": "used",
     "at": 7752,
     "bytes": 43,
     "pnr": 4109,
     "status": "WL"
    },
    {
     "slot": 10,
     "state": "used",
     "at": 7696,
     "bytes": 49,
     "pnr": 4110,
     "status": "CNF"
    },
    {
     "slot": 11,
     "state": "used",
     "at": 7648,
     "bytes": 43,
     "pnr": 4111,
     "status": "WL"
    },
    {
     "slot": 12,
     "state": "used",
     "at": 7592,
     "bytes": 50,
     "pnr": 4112,
     "status": "CNF"
    },
    {
     "slot": 13,
     "state": "used",
     "at": 7544,
     "bytes": 44,
     "pnr": 4113,
     "status": "CAN"
    },
    {
     "slot": 14,
     "state": "used",
     "at": 7496,
     "bytes": 44,
     "pnr": 4102,
     "status": "CAN"
    }
   ]
  }
 },
 "memory": {
  "shared": "128MB",
  "frames": 16384,
  "scans": [
   {
    "name": "passenger",
    "pages": 50,
    "runs": [
     {
      "hit": 0,
      "read": 50,
      "held": 50
     },
     {
      "hit": 50,
      "read": 0,
      "held": 50
     }
    ]
   },
   {
    "name": "archive",
    "pages": 6016,
    "runs": [
     {
      "hit": 0,
      "read": 6016,
      "held": 98
     },
     {
      "hit": 98,
      "read": 5918,
      "held": 196
     }
    ]
   }
  ]
 }
}
