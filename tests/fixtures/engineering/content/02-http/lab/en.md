@@ task
Write isFresh(headers, age): true when a cache may answer from the stored response without asking the server (RFC 9111, §4.2).

@@ test fresh-example
A response with max-age=60 is fresh at age 10.

@@ test fresh-within-max-age
A response is fresh while its age is below its max-age.

@@ test stale-at-max-age
A response whose age has reached its max-age is stale.

@@ test no-store
A response marked no-store is never answered from the cache.
