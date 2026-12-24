import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const r: AtlasLanguage = {
  ready: true,
  version: 'R 4.4',
  line: 'Made for statistics: every value is a whole row of values.',
  about: {
    why: 'Ross Ihaka and Robert Gentleman in Auckland wanted something to teach their data analysis courses with. It became free software in 1995.',
    use: 'Statistics, medical studies, biology, and the charts in research papers.',
    not: 'Apps, websites or general tools. Python is usually the easier choice there.',
  },
  docs: [
    { label: 'An introduction to R', href: 'https://cran.r-project.org/doc/manuals/r-release/R-intro.html' },
    { label: 'Tidyverse style guide', href: 'https://style.tidyverse.org/' },
    { label: 'Where R came from', href: 'https://cran.r-project.org/doc/html/interface98-paper/paper_2.html' },
  ],
  stops: {
    'pl-arrays': {
      note: 'Counting starts at 1, and `-1` means all but the first. All items have one type.',
      code: `nums <- c(3, 1, 4)
nums <- c(nums, 5)
print(nums[1])
print(nums[-1])
print(length(nums))
print(nums[99])
print(nums * 2)
print(nums[nums > 2])`,
      out: `[1] 3
[1] 1 4 5
[1] 4
[1] NA
[1]  6  2  8 10
[1] 3 4 5`,
    },
    'pl-grids': {
      note: '`matrix` is built in. It fills column by column unless you say `byrow = TRUE`.',
      code: `grid <- matrix(1:6, nrow = 2)
print(grid)
print(grid[1, 2])
print(grid[2, ])

rows <- matrix(1:6, nrow = 2, byrow = TRUE)
print(rows)
print(dim(rows))`,
      out: `     [,1] [,2] [,3]
[1,]    1    3    5
[2,]    2    4    6
[1] 3
[1] 2 4 6
     [,1] [,2] [,3]
[1,]    1    2    3
[2,]    4    5    6
[1] 2 3`,
    },
    'pl-strings': {
      note: '`paste` joins with spaces, `paste0` without. `gsub` replaces every match, `sub` the first.',
      code: `s <- "red,green,blue"
parts <- strsplit(s, ",")[[1]]
print(parts)
print(paste(parts, collapse = "-"))
print(toupper(s))
print(sub("red", "pink", s))
print(grepl("blue", s))
print(paste0("R", 4))`,
      out: `[1] "red"   "green" "blue" 
[1] "red-green-blue"
[1] "RED,GREEN,BLUE"
[1] "pink,green,blue"
[1] TRUE
[1] "R4"`,
    },
    'pl-maps-sets': {
      note: 'A row of values can have names. `table` counts for you.',
      code: `prices <- c(tea = 10, milk = 30)
prices["bus"] <- 25
print(prices["milk"])
print(names(prices))
print("sugar" %in% names(prices))

print(table(c("tea", "milk", "tea")))
print(unique(c(1, 2, 2, 3)))`,
      out: `milk 
  30 
[1] "tea"  "milk" "bus" 
[1] FALSE

milk  tea 
   1    2 
[1] 1 2 3`,
    },
    'pl-iteration': {
      note: 'Most work takes the whole row at once. `sapply` is map, for items that are rows themselves. `|>` hands a value on.',
      code: `nums <- 1:4
print(nums^2)
print(sum(nums[nums %% 2 == 0]^2))

marks <- list(Asha = c(70, 80), Ravi = 65)
print(sapply(marks, mean))

c(16, 9, 4) |> sqrt() |> rev() |> print()`,
      out: `[1]  1  4  9 16
[1] 20
Asha Ravi 
  75   65 
[1] 2 3 4`,
    },
    'pl-conditions': {
      note: 'A comparison answers for every item at once. For one answer, use `any` or `all`.',
      code: `age <- 16
print(age >= 13 && age <= 19)
print(!(age > 18))

marks <- c(35, 72, 90)
print(marks >= 40)
print(any(marks >= 90))
print(marks == NA)
print(is.na(NA))`,
      out: `[1] TRUE
[1] TRUE
[1] FALSE  TRUE  TRUE
[1] TRUE
[1] NA NA NA
[1] TRUE`,
    },
    'pl-if': {
      note: '`if` takes one answer. `ifelse` decides for a whole row of values.',
      code: `marks <- 72
if (marks >= 90) {
  cat("A\\n")
} else if (marks >= 60) {
  cat("B\\n")
} else {
  cat("C\\n")
}

print(ifelse(c(35, 72) >= 40, "pass", "fail"))
cat(switch("sat", sat = , sun = "weekend", "weekday"), "\\n")`,
      out: `B
[1] "fail" "pass"
weekend `,
    },
    'pl-loops': {
      note: `\`next\` is continue. Many loops aren't needed: sums and comparisons take the whole row.`,
      code: `for (i in 1:3) {
  cat(i, "\\n")
}

for (n in 5:1) {
  if (n == 4) next
  if (n == 2) break
  cat("n =", n, "\\n")
}

n <- 20
while (n > 3) n <- n %/% 2
cat(n, "\\n")
print((1:3) * 10)`,
      out: `1 
2 
3 
n = 5 
n = 3 
2 
[1] 10 20 30`,
    },
    'pl-patterns': {
      note: '`strrep` repeats text, `paste` joins the row; `seq_len(row)` counts from 1 to `row`.',
      code: `for (row in 1:4) {
  writeLines(strrep("*", row))
}

for (row in 1:3) {
  writeLines(paste(seq_len(row), collapse = " "))
}`,
      out: `*
**
***
****
1
1 2
1 2 3`,
    },
    'pl-debugging': {
      note: 'It names the call that failed, but no line. In the console, `traceback()` then shows who called it.',
      code: `total <- function(prices) {
  sum(prices)
}

print(total(c(10, 20)))
print(total(c(10, "20")))`,
      out: '[1] 30',
      err: `Error in sum(prices) : invalid 'type' (character) of argument
Calls: print -> total
Execution halted`,
    },
    'pl-errors': {
      note: '`stop` throws, `tryCatch` catches. A `warning` is milder: the program goes on.',
      code: `read_age <- function(text) {
  if (!grepl("^[0-9]+$", text)) stop("not a number: ", text)
  as.integer(text)
}

for (text in c("20", "abc")) {
  tryCatch(
    print(read_age(text)),
    error = \\(e) cat("Problem:", conditionMessage(e), "\\n"),
    finally = cat("checked", text, "\\n")
  )
}`,
      out: `[1] 20
checked 20 
Problem: not a number: abc 
checked abc `,
    },
    'pl-files': {
      note: '`writeLines` and `readLines` take a whole file. `read.csv` gives you a table at once.',
      code: `writeLines(c("name,marks", "Asha,80", "Ravi,65"), "marks.csv")
print(readLines("marks.csv")[1])

marks <- read.csv("marks.csv")
print(mean(marks$marks))

unlink("marks.csv")
print(file.exists("marks.csv"))`,
      out: `[1] "name,marks"
[1] 72.5
[1] FALSE`,
    },
    'pl-functions': {
      note: 'A function is a value with a name. The last value is the answer; arguments can be named.',
      code: `area <- function(width, height = 1) {
  width * height
}

min_max <- function(x) {
  list(low = min(x), high = max(x))
}

print(area(3, 4))
print(area(height = 5, width = 2))
result <- min_max(c(4, 9, 2))
cat(result$low, "to", result$high, "\\n")`,
      out: `[1] 12
[1] 10
2 to 9 `,
    },
    'pl-scope': {
      note: 'A function reads outside names, but `<-` inside makes its own. A block `{ }` is no scope.',
      code: `total <- 10
change <- function() {
  total <- total + 5
  total
}

print(change())
print(total)

for (i in 1:3) last <- i * 2
print(last)`,
      out: `[1] 15
[1] 10
[1] 6`,
    },
    'pl-passing': {
      note: 'A function works on its own copy. To keep a change, return it and store it.',
      code: `add_item <- function(list) {
  list <- c(list, 4)
  list
}

numbers <- c(1, 2, 3)
add_item(numbers)
print(numbers)

numbers <- add_item(numbers)
print(numbers)`,
      out: `[1] 1 2 3 4
[1] 1 2 3
[1] 1 2 3 4`,
    },
    'pl-recursion': {
      note: 'Results are decimal numbers with about 16 exact digits: 25! is close, not exact.',
      code: `factorial_of <- function(n) {
  if (n <= 1) return(1)
  n * factorial_of(n - 1)
}

print(factorial_of(5))
print(factorial_of(25))`,
      out: `[1] 120
[1] 1.551121e+25`,
    },
    'pl-closures': {
      note: '`<<-` changes the variable outside. `\\(n)` is short for `function(n)`.',
      code: `counter <- function() {
  count <- 0
  function() {
    count <<- count + 1
    count
  }
}

tick <- counter()
invisible(tick())
invisible(tick())
print(tick())

double <- \\(n) n * 2
print(double(21))`,
      out: `[1] 3
[1] 42`,
    },
    'pl-memory': {
      note: 'Two names act like two copies. R really copies only when one of them changes.',
      code: `a <- c(1, 2)
b <- a
b[3] <- 3
print(a)
print(b)

shared <- new.env()
other <- shared
other$n <- 5
print(shared$n)`,
      out: `[1] 1 2
[1] 1 2 3
[1] 5`,
    },
    'pl-structs': {
      note: `A \`list\` with names is a record. A \`data.frame\` is a table of them, R's favourite.`,
      code: `asha <- list(name = "Asha", marks = 72)
asha$marks <- 80
cat(asha$name, asha$marks, "\\n")

students <- data.frame(
  name = c("Asha", "Ravi"),
  marks = c(80, 65)
)
print(students)
print(students$marks[students$name == "Ravi"])
print(factor("low", levels = c("low", "high")))`,
      out: `Asha 80 
  name marks
1 Asha    80
2 Ravi    65
[1] 65
[1] low
Levels: low high`,
    },
    'pl-modules': {
      note: '`source` runs another file. `library` loads a package; `stats::median` takes one thing from it.',
      code: `source("greeting.R")
library(tools)

cat(hello("Asha"), "\\n")
cat(toTitleCase("tea and milk"), "\\n")
print(stats::median(c(3, 9, 4)))`,
      files: [{ name: 'greeting.R', code: `hello <- function(name) {
  paste0("Hello, ", name, "!")
}` }],
      out: `Hello, Asha! 
Tea and Milk 
[1] 4`,
    },
    'pl-testing': {
      note: '`stopifnot` is built in: silent when all is true. Packages use testthat.',
      code: `is_leap <- function(year) {
  year %% 4 == 0 & year %% 100 != 0 | year %% 400 == 0
}

stopifnot(
  "every fourth year" = is_leap(2028),
  "not most centuries" = !is_leap(1900),
  "every fourth century" = is_leap(2000)
)
cat("all tests passed\\n")
print(is_leap(c(2024, 2025, 2026)))`,
      out: `all tests passed
[1]  TRUE FALSE FALSE`,
    },
    'pl-projects': {
      note: 'An expense list: `tapply` adds up by name, so no loop is needed for the sums.',
      code: `input <- read.table(file("stdin"))
names(input) <- c("item", "price")

totals <- tapply(input$price, input$item, sum)
totals <- sort(totals, decreasing = TRUE)

cat(sprintf("%-6s %4d\\n", names(totals), totals), sep = "")
cat("Total:", sum(input$price), "\\n")`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55 `,
    },
    'pl-next-language': {
      note: 'The trap: a short row is repeated to fit a longer one, often without a warning. To look something up, use `%in%`.',
      code: `print(c(10, 20, 30, 40) + c(1, 2))

days <- c("sat", "mon", "sun", "sat")
print(days == c("sat", "sun"))
print(days %in% c("sat", "sun"))`,
      out: `[1] 11 22 31 42
[1]  TRUE FALSE FALSE FALSE
[1]  TRUE FALSE  TRUE  TRUE`,
    },
    'pl-first-program': {
      note: '`cat` prints plain text. `print` shows a value the R way, with a `[1]` in front.',
      code: `cat("Hello, Nexora!\\n")
print("Hello, Nexora!")`,
      out: `Hello, Nexora!
[1] "Hello, Nexora!"`,
    },
    'pl-variables': {
      note: '`<-` gives a name its value. A dot in a name is just a letter: `first.name` is one word.',
      code: `name <- "Asha"
age <- 19
age <- age + 1
cat(name, "is", age, "\\n")
print(class(age))

age <- "twenty"
print(class(age))`,
      out: `Asha is 20 
[1] "numeric"
[1] "character"`,
    },
    'pl-numbers': {
      note: 'A plain `7` is a decimal number; `7L` is whole. `%/%` rounds down, `%%` is the rest.',
      code: `print(7 / 2)
print(7 %/% 2)
print(-7 %% 3)
print(2^10)
print(class(7))
print(class(7L))
print(0.1 + 0.2 == 0.3)
print(isTRUE(all.equal(0.1 + 0.2, 0.3)))`,
      out: `[1] 3.5
[1] 3
[1] 2
[1] 1024
[1] "numeric"
[1] "integer"
[1] FALSE
[1] TRUE`,
    },
    'pl-bits': {
      note: 'No signs for it; there are functions, and they work on whole numbers only.',
      code: `a <- 6L
b <- 3L
print(bitwAnd(a, b))
print(bitwOr(a, b))
print(bitwXor(a, b))
print(bitwShiftL(1L, 4L))
print(strtoi("110", base = 2))`,
      out: `[1] 2
[1] 7
[1] 5
[1] 16
[1] 6`,
    },
    'pl-text': {
      note: '`length` of a text is 1: it is one value. `nchar` counts the characters.',
      code: `word <- "नदी"
print(length(word))
print(nchar(word))
print(nchar(word, "bytes"))
print(utf8ToInt("A"))
print(intToUtf8(98))
print(substr("Rome", 1, 1))`,
      out: `[1] 1
[1] 3
[1] 9
[1] 65
[1] "b"
[1] "R"`,
    },
    'pl-input-output': {
      note: '`readLines` gives text; turn it into numbers with `as.numeric`.',
      code: `input <- readLines("stdin")
name <- input[1]
nums <- as.numeric(strsplit(input[2], " ")[[1]])
cat("Hello, ", name, "!\\n", sep = "")
cat("Sum:", sum(nums), "\\n")
cat(sprintf("%.2f", nums[1] / 2), "\\n")`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7 
1.50 `,
    },
  },
}
export default r
