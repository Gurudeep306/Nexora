@@ task
Write `isFresh(headers, age)` for a browser's own (private) cache: it returns true when the cache may answer from the stored response without asking the server, and false otherwise (RFC 9111, §4.2).

A stored response is fresh while its freshness lifetime is greater than its current age. Its lifetime comes from the `max-age` directive of `Cache-Control` when there is one; otherwise from `Expires` minus `Date`, in seconds; an `Expires` that is not a valid date means already expired. `max-age` wins over `Expires`. A response marked `no-store` is never answered from the cache, and one marked `no-cache` must be checked with the server first, so it is never fresh here. When nothing gives a lifetime, return false: this lab does not guess one. Directive names are case-insensitive, and `Cache-Control` may list several, separated by commas.

This is the first part of the module's lab; later lessons of this module add validation with ETag and 304 to the same cache.

@@ test max-age-example
A response with `max-age=60` is fresh at age 10.

@@ test expires-example
A response whose Expires is 120 seconds after its Date is fresh at age 30.

@@ test fresh-within-max-age
A response is fresh while its age is below its max-age, among other directives.

@@ test stale-at-max-age
A response whose age has reached its max-age is stale.

@@ test no-store
A response marked no-store is never answered from the cache.

@@ test no-cache
A response marked no-cache must be checked with the server, so it is not fresh.

@@ test expires
Without max-age, the lifetime is Expires minus Date; an invalid Expires means already expired.

@@ test max-age-over-expires
When both are present, max-age decides, even if Expires is in the past.

@@ test no-lifetime
A response with neither max-age nor Expires is not fresh.
