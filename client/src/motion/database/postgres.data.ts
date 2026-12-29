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
 },
 "big": {
  "passenger": {
   "pages": 50,
   "rows": 6000
  },
  "booking": {
   "pages": 153,
   "rows": 24000
  },
  "explain": [
   {
    "name": "holiday",
    "sql": "SELECT name FROM booking JOIN passenger USING (pid) WHERE day = '2027-01-15' AND status = 'WL'",
    "plan": {
     "node": "Nested Loop",
     "first": 0.28,
     "cost": 634.7,
     "guess": 19,
     "rows": 572,
     "loops": 1,
     "pages": 1869,
     "kids": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 513,
       "guess": 19,
       "rows": 572,
       "loops": 1,
       "removed": 23428,
       "conds": [
        [
         "Filter",
         "((day = '2027-01-15'::date) AND (status = 'WL'))"
        ]
       ],
       "pages": 153
      },
      {
       "node": "Index Scan",
       "table": "passenger",
       "index": "passenger_pkey",
       "first": 0.28,
       "cost": 6.41,
       "guess": 1,
       "rows": 1,
       "loops": 572,
       "conds": [
        [
         "Index Cond",
         "(pid = booking.pid)"
        ]
       ],
       "pages": 1716
      }
     ]
    },
    "text": [
     "Nested Loop  (cost=0.28..634.70 rows=19 width=14) (actual rows=572.00 loops=1)",
     "  Buffers: shared hit=1869",
     "  ->  Seq Scan on booking  (cost=0.00..513.00 rows=19 width=4) (actual rows=572.00 loops=1)",
     "        Filter: ((day = '2027-01-15') AND (status = 'WL'))",
     "        Rows Removed by Filter: 23428",
     "        Buffers: shared hit=153",
     "  ->  Index Scan using passenger_pkey on passenger  (cost=0.28..6.41 rows=1 width=18) (actual rows=1.00 loops=572)",
     "        Index Cond: (pid = booking.pid)",
     "        Buffers: shared hit=1716"
    ]
   },
   {
    "name": "holiday, new statistics",
    "sql": "SELECT name FROM booking JOIN passenger USING (pid) WHERE day = '2027-01-15' AND status = 'WL'",
    "plan": {
     "node": "Hash Join",
     "first": 520.15,
     "cost": 680.87,
     "guess": 572,
     "rows": 572,
     "loops": 1,
     "conds": [
      [
       "Hash Cond",
       "(passenger.pid = booking.pid)"
      ]
     ],
     "pages": 203,
     "kids": [
      {
       "node": "Seq Scan",
       "table": "passenger",
       "first": 0,
       "cost": 110,
       "guess": 6000,
       "rows": 6000,
       "loops": 1,
       "pages": 50
      },
      {
       "node": "Hash",
       "first": 513,
       "cost": 513,
       "guess": 572,
       "rows": 572,
       "loops": 1,
       "batches": 1,
       "pages": 153,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "booking",
         "first": 0,
         "cost": 513,
         "guess": 572,
         "rows": 572,
         "loops": 1,
         "removed": 23428,
         "conds": [
          [
           "Filter",
           "((day = '2027-01-15'::date) AND (status = 'WL'))"
          ]
         ],
         "pages": 153
        }
       ]
      }
     ]
    },
    "text": [
     "Hash Join  (cost=520.15..680.87 rows=572 width=14) (actual rows=572.00 loops=1)",
     "  Hash Cond: (passenger.pid = booking.pid)",
     "  Buffers: shared hit=203",
     "  ->  Seq Scan on passenger  (cost=0.00..110.00 rows=6000 width=18) (actual rows=6000.00 loops=1)",
     "        Buffers: shared hit=50",
     "  ->  Hash  (cost=513.00..513.00 rows=572 width=4) (actual rows=572.00 loops=1)",
     "        Buckets: 1024  Batches: 1  Memory Usage: 20kB",
     "        Buffers: shared hit=153",
     "        ->  Seq Scan on booking  (cost=0.00..513.00 rows=572 width=4) (actual rows=572.00 loops=1)",
     "              Filter: ((day = '2027-01-15') AND (status = 'WL'))",
     "              Rows Removed by Filter: 23428",
     "              Buffers: shared hit=153"
    ]
   },
   {
    "name": "february",
    "sql": "SELECT name FROM booking JOIN passenger USING (pid) WHERE day = '2027-02-01'",
    "plan": {
     "node": "Nested Loop",
     "first": 0.28,
     "cost": 538.28,
     "guess": 1,
     "rows": 4000,
     "loops": 1,
     "pages": 12179,
     "kids": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 529.98,
       "guess": 1,
       "rows": 4000,
       "loops": 1,
       "removed": 24000,
       "conds": [
        [
         "Filter",
         "(day = '2027-02-01'::date)"
        ]
       ],
       "pages": 179
      },
      {
       "node": "Index Scan",
       "table": "passenger",
       "index": "passenger_pkey",
       "first": 0.28,
       "cost": 8.3,
       "guess": 1,
       "rows": 1,
       "loops": 4000,
       "conds": [
        [
         "Index Cond",
         "(pid = booking.pid)"
        ]
       ],
       "pages": 12000
      }
     ]
    },
    "text": [
     "Nested Loop  (cost=0.28..538.28 rows=1 width=14) (actual rows=4000.00 loops=1)",
     "  Buffers: shared hit=12179",
     "  ->  Seq Scan on booking  (cost=0.00..529.98 rows=1 width=4) (actual rows=4000.00 loops=1)",
     "        Filter: (day = '2027-02-01')",
     "        Rows Removed by Filter: 24000",
     "        Buffers: shared hit=179",
     "  ->  Index Scan using passenger_pkey on passenger  (cost=0.28..8.30 rows=1 width=18) (actual rows=1.00 loops=4000)",
     "        Index Cond: (pid = booking.pid)",
     "        Buffers: shared hit=12000"
    ]
   },
   {
    "name": "february, new statistics",
    "sql": "SELECT name FROM booking JOIN passenger USING (pid) WHERE day = '2027-02-01'",
    "plan": {
     "node": "Hash Join",
     "first": 185,
     "cost": 724.51,
     "guess": 4000,
     "rows": 4000,
     "loops": 1,
     "conds": [
      [
       "Hash Cond",
       "(booking.pid = passenger.pid)"
      ]
     ],
     "pages": 229,
     "kids": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 529,
       "guess": 4000,
       "rows": 4000,
       "loops": 1,
       "removed": 24000,
       "conds": [
        [
         "Filter",
         "(day = '2027-02-01'::date)"
        ]
       ],
       "pages": 179
      },
      {
       "node": "Hash",
       "first": 110,
       "cost": 110,
       "guess": 6000,
       "rows": 6000,
       "loops": 1,
       "batches": 1,
       "pages": 50,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "passenger",
         "first": 0,
         "cost": 110,
         "guess": 6000,
         "rows": 6000,
         "loops": 1,
         "pages": 50
        }
       ]
      }
     ]
    },
    "text": [
     "Hash Join  (cost=185.00..724.51 rows=4000 width=14) (actual rows=4000.00 loops=1)",
     "  Hash Cond: (booking.pid = passenger.pid)",
     "  Buffers: shared hit=229",
     "  ->  Seq Scan on booking  (cost=0.00..529.00 rows=4000 width=4) (actual rows=4000.00 loops=1)",
     "        Filter: (day = '2027-02-01')",
     "        Rows Removed by Filter: 24000",
     "        Buffers: shared hit=179",
     "  ->  Hash  (cost=110.00..110.00 rows=6000 width=18) (actual rows=6000.00 loops=1)",
     "        Buckets: 8192  Batches: 1  Memory Usage: 290kB",
     "        Buffers: shared hit=50",
     "        ->  Seq Scan on passenger  (cost=0.00..110.00 rows=6000 width=18) (actual rows=6000.00 loops=1)",
     "              Buffers: shared hit=50"
    ]
   }
  ],
  "sorts": [
   {
    "mem": "64kB",
    "method": "external merge",
    "where": "Disk",
    "kb": 816
   },
   {
    "mem": "1MB",
    "method": "external merge",
    "where": "Disk",
    "kb": 800
   },
   {
    "mem": "4MB",
    "method": "quicksort",
    "where": "Memory",
    "kb": 1706
   }
  ],
  "joins": [
   {
    "name": "hashjoin",
    "sql": "SELECT name, day FROM passenger JOIN booking USING (pid)",
    "plan": {
     "node": "Hash Join",
     "first": 185,
     "cost": 641.04,
     "guess": 24000,
     "rows": 24000,
     "loops": 1,
     "conds": [
      [
       "Hash Cond",
       "(booking.pid = passenger.pid)"
      ]
     ],
     "pages": 203,
     "kids": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 393,
       "guess": 24000,
       "rows": 24000,
       "loops": 1,
       "pages": 153
      },
      {
       "node": "Hash",
       "first": 110,
       "cost": 110,
       "guess": 6000,
       "rows": 6000,
       "loops": 1,
       "batches": 1,
       "pages": 50,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "passenger",
         "first": 0,
         "cost": 110,
         "guess": 6000,
         "rows": 6000,
         "loops": 1,
         "pages": 50
        }
       ]
      }
     ]
    },
    "text": [
     "Hash Join  (cost=185.00..641.04 rows=24000 width=18) (actual rows=24000.00 loops=1)",
     "  Hash Cond: (booking.pid = passenger.pid)",
     "  Buffers: shared hit=203",
     "  ->  Seq Scan on booking  (cost=0.00..393.00 rows=24000 width=8) (actual rows=24000.00 loops=1)",
     "        Buffers: shared hit=153",
     "  ->  Hash  (cost=110.00..110.00 rows=6000 width=18) (actual rows=6000.00 loops=1)",
     "        Buckets: 8192  Batches: 1  Memory Usage: 290kB",
     "        Buffers: shared hit=50",
     "        ->  Seq Scan on passenger  (cost=0.00..110.00 rows=6000 width=18) (actual rows=6000.00 loops=1)",
     "              Buffers: shared hit=50"
    ]
   },
   {
    "name": "mergejoin",
    "sql": "SELECT name, day FROM passenger JOIN booking USING (pid)",
    "plan": {
     "node": "Merge Join",
     "first": 2139.38,
     "cost": 2729.36,
     "guess": 24000,
     "rows": 24000,
     "loops": 1,
     "conds": [
      [
       "Merge Cond",
       "(passenger.pid = booking.pid)"
      ]
     ],
     "pages": 221,
     "kids": [
      {
       "node": "Index Scan",
       "table": "passenger",
       "index": "passenger_pkey",
       "first": 0.28,
       "cost": 215.28,
       "guess": 6000,
       "rows": 6000,
       "loops": 1,
       "pages": 68
      },
      {
       "node": "Sort",
       "first": 2139.09,
       "cost": 2199.09,
       "guess": 24000,
       "rows": 24000,
       "loops": 1,
       "sort": "quicksort",
       "space": "Memory",
       "conds": [
        [
         "Sort Key",
         "booking.pid"
        ]
       ],
       "pages": 153,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "booking",
         "first": 0,
         "cost": 393,
         "guess": 24000,
         "rows": 24000,
         "loops": 1,
         "pages": 153
        }
       ]
      }
     ]
    },
    "text": [
     "Merge Join  (cost=2139.38..2729.36 rows=24000 width=18) (actual rows=24000.00 loops=1)",
     "  Merge Cond: (passenger.pid = booking.pid)",
     "  Buffers: shared hit=221",
     "  ->  Index Scan using passenger_pkey on passenger  (cost=0.28..215.28 rows=6000 width=18) (actual rows=6000.00 loops=1)",
     "        Buffers: shared hit=68",
     "  ->  Sort  (cost=2139.09..2199.09 rows=24000 width=8) (actual rows=24000.00 loops=1)",
     "        Sort Key: booking.pid",
     "        Sort Method: quicksort  Memory: 1331kB",
     "        Buffers: shared hit=153",
     "        ->  Seq Scan on booking  (cost=0.00..393.00 rows=24000 width=8) (actual rows=24000.00 loops=1)",
     "              Buffers: shared hit=153"
    ]
   },
   {
    "name": "nestloop",
    "sql": "SELECT name, day FROM passenger JOIN booking USING (pid)",
    "plan": {
     "node": "Nested Loop",
     "first": 0.28,
     "cost": 7868.88,
     "guess": 24000,
     "rows": 24000,
     "loops": 1,
     "pages": 72153,
     "kids": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 393,
       "guess": 24000,
       "rows": 24000,
       "loops": 1,
       "pages": 153
      },
      {
       "node": "Index Scan",
       "table": "passenger",
       "index": "passenger_pkey",
       "first": 0.28,
       "cost": 0.31,
       "guess": 1,
       "rows": 1,
       "loops": 24000,
       "conds": [
        [
         "Index Cond",
         "(pid = booking.pid)"
        ]
       ],
       "pages": 72000
      }
     ]
    },
    "text": [
     "Nested Loop  (cost=0.28..7868.88 rows=24000 width=18) (actual rows=24000.00 loops=1)",
     "  Buffers: shared hit=72153",
     "  ->  Seq Scan on booking  (cost=0.00..393.00 rows=24000 width=8) (actual rows=24000.00 loops=1)",
     "        Buffers: shared hit=153",
     "  ->  Index Scan using passenger_pkey on passenger  (cost=0.28..0.31 rows=1 width=18) (actual rows=1.00 loops=24000)",
     "        Index Cond: (pid = booking.pid)",
     "        Buffers: shared hit=72000"
    ]
   }
  ],
  "lab": {
   "queries": [
    {
     "name": "my bookings",
     "sql": "SELECT pnr, day FROM booking WHERE pid = 4000"
    },
    {
     "name": "one day",
     "sql": "SELECT count(*) FROM booking WHERE day = '2027-01-11'"
    },
    {
     "name": "one train, one day",
     "sql": "SELECT count(*) FROM booking WHERE train_no = 29105 AND day = '2027-01-11'"
    }
   ],
   "indexes": [
    {
     "cols": "",
     "pages": 0,
     "plans": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 453,
       "guess": 4,
       "rows": 4,
       "loops": 1,
       "removed": 23996,
       "conds": [
        [
         "Filter",
         "(pid = 4000)"
        ]
       ],
       "pages": 153
      },
      {
       "node": "Aggregate",
       "first": 455,
       "cost": 455.01,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 153,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "booking",
         "first": 0,
         "cost": 453,
         "guess": 800,
         "rows": 800,
         "loops": 1,
         "removed": 23200,
         "conds": [
          [
           "Filter",
           "(day = '2027-01-11'::date)"
          ]
         ],
         "pages": 153
        }
       ]
      },
      {
       "node": "Aggregate",
       "first": 513.1,
       "cost": 513.11,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 153,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "booking",
         "first": 0,
         "cost": 513,
         "guess": 40,
         "rows": 40,
         "loops": 1,
         "removed": 23960,
         "conds": [
          [
           "Filter",
           "((train_no = 29105) AND (day = '2027-01-11'::date))"
          ]
         ],
         "pages": 153
        }
       ]
      }
     ],
     "insert": 7
    },
    {
     "cols": "pid",
     "pages": 38,
     "plans": [
      {
       "node": "Bitmap Heap Scan",
       "table": "booking",
       "first": 4.32,
       "cost": 18.43,
       "guess": 4,
       "rows": 4,
       "loops": 1,
       "heap": 4,
       "conds": [
        [
         "Recheck Cond",
         "(pid = 4000)"
        ]
       ],
       "pages": 6,
       "kids": [
        {
         "node": "Bitmap Index Scan",
         "index": "lab",
         "first": 0,
         "cost": 4.32,
         "guess": 4,
         "rows": 4,
         "loops": 1,
         "conds": [
          [
           "Index Cond",
           "(pid = 4000)"
          ]
         ],
         "pages": 2
        }
       ]
      },
      {
       "node": "Aggregate",
       "first": 455,
       "cost": 455.01,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 153,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "booking",
         "first": 0,
         "cost": 453,
         "guess": 800,
         "rows": 800,
         "loops": 1,
         "removed": 23200,
         "conds": [
          [
           "Filter",
           "(day = '2027-01-11'::date)"
          ]
         ],
         "pages": 153
        }
       ]
      },
      {
       "node": "Aggregate",
       "first": 513.1,
       "cost": 513.11,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 153,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "booking",
         "first": 0,
         "cost": 513,
         "guess": 40,
         "rows": 40,
         "loops": 1,
         "removed": 23960,
         "conds": [
          [
           "Filter",
           "((train_no = 29105) AND (day = '2027-01-11'::date))"
          ]
         ],
         "pages": 153
        }
       ]
      }
     ],
     "insert": 9
    },
    {
     "cols": "day",
     "pages": 25,
     "plans": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 453,
       "guess": 4,
       "rows": 4,
       "loops": 1,
       "removed": 23996,
       "conds": [
        [
         "Filter",
         "(pid = 4000)"
        ]
       ],
       "pages": 153
      },
      {
       "node": "Aggregate",
       "first": 24.29,
       "cost": 24.3,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 5,
       "kids": [
        {
         "node": "Index Only Scan",
         "table": "booking",
         "index": "lab",
         "first": 0.29,
         "cost": 22.29,
         "guess": 800,
         "rows": 800,
         "loops": 1,
         "fetches": 4,
         "conds": [
          [
           "Index Cond",
           "(day = '2027-01-11'::date)"
          ]
         ],
         "pages": 5
        }
       ]
      },
      {
       "node": "Aggregate",
       "first": 175.4,
       "cost": 175.41,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 156,
       "kids": [
        {
         "node": "Bitmap Heap Scan",
         "table": "booking",
         "first": 10.3,
         "cost": 175.3,
         "guess": 40,
         "rows": 40,
         "loops": 1,
         "removed": 760,
         "heap": 153,
         "conds": [
          [
           "Recheck Cond",
           "(day = '2027-01-11'::date)"
          ],
          [
           "Filter",
           "(train_no = 29105)"
          ]
         ],
         "pages": 156,
         "kids": [
          {
           "node": "Bitmap Index Scan",
           "index": "lab",
           "first": 0,
           "cost": 10.29,
           "guess": 800,
           "rows": 800,
           "loops": 1,
           "conds": [
            [
             "Index Cond",
             "(day = '2027-01-11'::date)"
            ]
           ],
           "pages": 3
          }
         ]
        }
       ]
      }
     ],
     "insert": 9
    },
    {
     "cols": "train_no, day",
     "pages": 23,
     "plans": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 453,
       "guess": 4,
       "rows": 4,
       "loops": 1,
       "removed": 23996,
       "conds": [
        [
         "Filter",
         "(pid = 4000)"
        ]
       ],
       "pages": 153
      },
      {
       "node": "Aggregate",
       "first": 50.3,
       "cost": 50.31,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 45,
       "kids": [
        {
         "node": "Index Only Scan",
         "table": "booking",
         "index": "lab",
         "first": 0.29,
         "cost": 48.3,
         "guess": 800,
         "rows": 800,
         "loops": 1,
         "fetches": 4,
         "conds": [
          [
           "Index Cond",
           "(day = '2027-01-11'::date)"
          ]
         ],
         "pages": 45
        }
       ]
      },
      {
       "node": "Aggregate",
       "first": 9.19,
       "cost": 9.2,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 3,
       "kids": [
        {
         "node": "Index Only Scan",
         "table": "booking",
         "index": "lab",
         "first": 0.29,
         "cost": 9.09,
         "guess": 40,
         "rows": 40,
         "loops": 1,
         "fetches": 0,
         "conds": [
          [
           "Index Cond",
           "((train_no = 29105) AND (day = '2027-01-11'::date))"
          ]
         ],
         "pages": 3
        }
       ]
      }
     ],
     "insert": 9
    },
    {
     "cols": "day, train_no",
     "pages": 23,
     "plans": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 453,
       "guess": 4,
       "rows": 4,
       "loops": 1,
       "removed": 23996,
       "conds": [
        [
         "Filter",
         "(pid = 4000)"
        ]
       ],
       "pages": 153
      },
      {
       "node": "Aggregate",
       "first": 24.29,
       "cost": 24.3,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 5,
       "kids": [
        {
         "node": "Index Only Scan",
         "table": "booking",
         "index": "lab",
         "first": 0.29,
         "cost": 22.29,
         "guess": 800,
         "rows": 800,
         "loops": 1,
         "fetches": 4,
         "conds": [
          [
           "Index Cond",
           "(day = '2027-01-11'::date)"
          ]
         ],
         "pages": 5
        }
       ]
      },
      {
       "node": "Aggregate",
       "first": 9.19,
       "cost": 9.2,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 3,
       "kids": [
        {
         "node": "Index Only Scan",
         "table": "booking",
         "index": "lab",
         "first": 0.29,
         "cost": 9.09,
         "guess": 40,
         "rows": 40,
         "loops": 1,
         "fetches": 0,
         "conds": [
          [
           "Index Cond",
           "((day = '2027-01-11'::date) AND (train_no = 29105))"
          ]
         ],
         "pages": 3
        }
       ]
      }
     ],
     "insert": 9
    },
    {
     "cols": "status",
     "pages": 23,
     "plans": [
      {
       "node": "Seq Scan",
       "table": "booking",
       "first": 0,
       "cost": 453,
       "guess": 4,
       "rows": 4,
       "loops": 1,
       "removed": 23996,
       "conds": [
        [
         "Filter",
         "(pid = 4000)"
        ]
       ],
       "pages": 153
      },
      {
       "node": "Aggregate",
       "first": 455,
       "cost": 455.01,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 153,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "booking",
         "first": 0,
         "cost": 453,
         "guess": 800,
         "rows": 800,
         "loops": 1,
         "removed": 23200,
         "conds": [
          [
           "Filter",
           "(day = '2027-01-11'::date)"
          ]
         ],
         "pages": 153
        }
       ]
      },
      {
       "node": "Aggregate",
       "first": 513.1,
       "cost": 513.11,
       "guess": 1,
       "rows": 1,
       "loops": 1,
       "pages": 153,
       "kids": [
        {
         "node": "Seq Scan",
         "table": "booking",
         "first": 0,
         "cost": 513,
         "guess": 40,
         "rows": 40,
         "loops": 1,
         "removed": 23960,
         "conds": [
          [
           "Filter",
           "((train_no = 29105) AND (day = '2027-01-11'::date))"
          ]
         ],
         "pages": 153
        }
       ]
      }
     ],
     "insert": 9
    }
   ]
  },
  "first": {
   "name": "my bookings",
   "sql": "SELECT pnr, day FROM booking WHERE pid = 4000",
   "plan": {
    "node": "Seq Scan",
    "table": "booking",
    "first": 0,
    "cost": 453,
    "guess": 4,
    "rows": 4,
    "loops": 1,
    "removed": 23996,
    "conds": [
     [
      "Filter",
      "(pid = 4000)"
     ]
    ],
    "pages": 153
   },
   "text": [
    "Seq Scan on booking  (cost=0.00..453.00 rows=4 width=8) (actual rows=4.00 loops=1)",
    "  Filter: (pid = 4000)",
    "  Rows Removed by Filter: 23996",
    "  Buffers: shared hit=153"
   ]
  },
  "copy": [
   {
    "name": "one train, one day",
    "count": 3,
    "read": 3,
    "write": 6
   },
   {
    "name": "all tickets",
    "count": 153,
    "read": 1,
    "write": 3
   }
  ]
 },
 "stores": {
  "docs": [
   {
    "pnr": 4101,
    "doc": {
     "day": "2027-01-15",
     "pnr": 4101,
     "paid": [
      540
     ],
     "seat": "C1-12",
     "train": "Aravalli Express",
     "passenger": {
      "name": "Asha Verma",
      "phone": "90000 11001"
     }
    }
   },
   {
    "pnr": 4102,
    "doc": {
     "day": "2027-01-16",
     "pnr": 4102,
     "paid": [
      1180
     ],
     "seat": "B2-17",
     "train": "Sabarmati Mail",
     "passenger": {
      "name": "Asha Verma",
      "phone": "90000 11001"
     }
    }
   },
   {
    "pnr": 4103,
    "doc": {
     "day": "2027-01-20",
     "pnr": 4103,
     "paid": [
      2150
     ],
     "seat": "A1-5",
     "train": "Western Night",
     "passenger": {
      "name": "Asha Verma",
      "phone": "90000 11001"
     }
    }
   },
   {
    "pnr": 4111,
    "doc": {
     "day": "2027-01-15",
     "pnr": 4111,
     "paid": [
      540
     ],
     "seat": null,
     "train": "Aravalli Express",
     "passenger": {
      "name": "Ravi Kumar",
      "phone": "90000 11006"
     }
    }
   }
  ],
  "phone": [
   {
    "sql": "UPDATE more.ticket SET doc = jsonb_set(doc, '{passenger,phone}', '\"90000 11099\"') WHERE doc->'passenger'->>'phone' = '90000 11001'",
    "rows": 3
   },
   {
    "sql": "UPDATE passenger SET phone = '90000 11099' WHERE pid = 1",
    "rows": 1
   },
   {
    "sql": "INSERT INTO more.ticket VALUES (4114, '{\"pnr\": 4114, \"passenger\": {\"name\": \"Zoya Sheikh\", \"fone\": \"90000 11008\"}}')",
    "rows": 1
   },
   {
    "sql": "SELECT pnr FROM more.ticket WHERE doc->'passenger'->>'phone' = '90000 11008'",
    "rows": 0
   },
   {
    "sql": "INSERT INTO passenger (pid, name, fone, city) VALUES (9, 'Zoya Sheikh', '90000 11009', 'Bhopal')",
    "error": "column \"fone\" of relation \"passenger\" does not exist"
   }
  ],
  "routes": {
   "NDLS": [
    {
     "code": "NDLS",
     "trains": 0,
     "path": [
      "NDLS"
     ]
    },
    {
     "code": "ADI",
     "trains": 1,
     "path": [
      "NDLS",
      "ADI"
     ]
    },
    {
     "code": "JP",
     "trains": 1,
     "path": [
      "NDLS",
      "JP"
     ]
    },
    {
     "code": "MMCT",
     "trains": 1,
     "path": [
      "NDLS",
      "MMCT"
     ]
    },
    {
     "code": "ADI",
     "trains": 2,
     "path": [
      "NDLS",
      "MMCT",
      "ADI"
     ]
    }
   ],
   "JP": [
    {
     "code": "JP",
     "trains": 0,
     "path": [
      "JP"
     ]
    },
    {
     "code": "NDLS",
     "trains": 1,
     "path": [
      "JP",
      "NDLS"
     ]
    },
    {
     "code": "ADI",
     "trains": 2,
     "path": [
      "JP",
      "NDLS",
      "ADI"
     ]
    },
    {
     "code": "MMCT",
     "trains": 2,
     "path": [
      "JP",
      "NDLS",
      "MMCT"
     ]
    },
    {
     "code": "ADI",
     "trains": 3,
     "path": [
      "JP",
      "NDLS",
      "MMCT",
      "ADI"
     ]
    }
   ],
   "ADI": [
    {
     "code": "ADI",
     "trains": 0,
     "path": [
      "ADI"
     ]
    },
    {
     "code": "NDLS",
     "trains": 1,
     "path": [
      "ADI",
      "NDLS"
     ]
    },
    {
     "code": "JP",
     "trains": 2,
     "path": [
      "ADI",
      "NDLS",
      "JP"
     ]
    },
    {
     "code": "MMCT",
     "trains": 2,
     "path": [
      "ADI",
      "NDLS",
      "MMCT"
     ]
    }
   ],
   "MMCT": [
    {
     "code": "MMCT",
     "trains": 0,
     "path": [
      "MMCT"
     ]
    },
    {
     "code": "ADI",
     "trains": 1,
     "path": [
      "MMCT",
      "ADI"
     ]
    },
    {
     "code": "NDLS",
     "trains": 2,
     "path": [
      "MMCT",
      "ADI",
      "NDLS"
     ]
    },
    {
     "code": "JP",
     "trains": 3,
     "path": [
      "MMCT",
      "ADI",
      "NDLS",
      "JP"
     ]
    }
   ],
   "BPL": [
    {
     "code": "BPL",
     "trains": 0,
     "path": [
      "BPL"
     ]
    }
   ]
  },
  "hold": [
   {
    "pid": 1,
    "min": 0,
    "rows": 1
   },
   {
    "pid": 2,
    "min": 9,
    "rows": 0
   },
   {
    "pid": 2,
    "min": 10,
    "rows": 1
   }
  ]
 }
}
