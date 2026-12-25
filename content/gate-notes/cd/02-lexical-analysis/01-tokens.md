---
id: tokens
subject: cd
chapter: lexical-analysis
title: "Tokens, lexemes and counting them"
order: 1
prerequisites: [phases]
pyq_topics: [cd/lexical]
est_minutes: 35
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every count is made by a scanner written in _checks/cd/_lib02.py."
  - "PYQs: src/gate/questions.json (cd/lexical); every key derived again in _checks/cd/ch02_pyqs.py."
  - "Facts checked against Aho, Lam, Sethi, Ullman, Compilers: Principles, Techniques, and Tools, sections 3.1 and 3.3, and the ANSI standard X3.9-1978 (FORTRAN 77)."
updated: "2026-12-24"
---

Read this: `if(count<10)`. You saw it at once: `if`, a bracket, `count`, smaller than, `10`, a bracket. But the file on the disk holds no words. It holds 12 characters in a row, and nothing marks where one word stops and the next begins.

In the last chapter you were the compiler and cut the line into words without thinking. A machine must be told how. That is the first real job, and this chapter is about it.

:::why{#why-tokens}
- **The problem:** a program is one long row of characters. Grammar rules speak about names, numbers and signs, not about single letters.
- **The obvious way:** let the parser work on characters, one by one.
- **Where it hurts:** then every grammar rule must also allow blanks, line ends and comments everywhere. And for `count` it makes five steps, though only one thing is there: a name.
- **The idea:** first cut the row into words, throw away what means nothing, and pass on only the **kind** of each word. The parser then sees `if ( id < num )`.
:::

:::viz{#story-cut-viz spec="cd-story-cut" mode="animate"}
:::

:::terms{#terms-tokens}
- **Scanner (lexical analyzer):** the part that cuts characters into words.
- **Token:** the kind of a word, such as “name” or “number”.
- **Lexeme:** the piece of text itself, such as `count` or `10`.
- **Pattern:** the rule that says which texts belong to a kind.
- **Keyword:** a word the language keeps for itself, such as `if` or `while`.
- **Operator:** a sign that does something, such as `+` or `<=`.
- **Lookahead:** peeking at the next character before you decide.
:::

## Cut one line by hand

Take `if(count<10)` and move your finger from left to right. At every character ask one question: **does it still belong to the word I am building?**

1. `i`, `f`: letters. The next one is `(`, and no word holds a bracket. So the word ends: `if`.
2. `(`: a word of its own. No longer word starts with a bracket.
3. `c`, `o`, `u`, `n`, `t`: letters. Then `<` stops it: `count`.
4. `<`: careful. It could become `<=`. Peek: the next character is `1`, so it stays `<`.
5. `1`, `0`: digits. Then `)` stops it: `10`.
6. `)`: a word of its own.

Six words. The scanner passes them on like this:

| Text (lexeme) | Kind (token) | What else is kept |
|---|---|---|
| `if` | keyword if | nothing |
| `(` | ( | nothing |
| `count` | id | its row in the symbol table |
| `<` | < | nothing |
| `10` | num | the value 10 |
| `)` | ) | nothing |

:::definition{#token-def term="Token, lexeme, pattern" depth="quick"}
A **lexeme** is the piece of text, such as `count`. A **token** is its kind with a value, such as (id, entry 3). A **pattern** says which lexemes belong to a token: a letter, then letters and digits.
:::

The parser asks only for the kind. For its grammar `count` and `total` are the same thing: a name. Which name it was matters later, so the table keeps it.

Three kinds of question grow out of this small job: how many words there are, when a peek is needed, and what happens when no word fits. The sections below take them in turn.

:::world{#world-tokens}
- **Colours in your editor:** keywords in one colour and strings in another. Many editors cut the text into tokens to do this.
- **A search box:** `"red shoes" -nike` is first cut into a quoted phrase and a word with a minus.
- **Language models:** also cut text into tokens before they read it, but by other rules: long words may become several pieces.
- **SQL and JSON:** every reader of these formats starts with a scanner.
:::

## Count the tokens in a C statement

**Picture it:** a cashier counts articles, not letters on the packets. A pack of six bottles is **one** article, and the paper bag is none.

In a program a string is such a pack, and a comment is the bag. Counting tokens shows that you know what the scanner hands over.

**Spot it:** “the number of tokens in the following C statement is”.

Cut from the first character on. Always take the **longest** piece that is a token.

:::machine{#fig-count spec="cd-02-count" depth="quick"}
:::

| One token | No token |
|---|---|
| a keyword, a name, a number | a blank, a tab, a new line |
| a whole string, quotes included | a comment |
| `++`, `<=`, `->`, `&&`, `+=` | |
| each of `( ) { } [ ] , ;` | |

:::trick{#trick-strings-first title="Quotes first, then pairs of signs" depth="quick"}
Put a box round every string and strike out every comment. Then look for two signs that stand together, such as `++`. Count last.

- **Works when:** the line is C, C++ or Java.
- **Fails when:** two signs touch but form no operator. `&i` is two tokens, and so is `=-` in `x=-1`.
- **Example:** `s = "a + b";` has 4 tokens, since the string is one.
:::

::::example{#ex-count level="easy" title="A line with an array" depth="quick"}
How many tokens are in `max = a[i] + 10;`?

:::step{why="Letters that touch form one name, and 10 is one number."}
`max`, `=`, `a`, `[`, `i`, `]`, `+`, `10`, `;`
:::

:::answer
9 tokens. Each bracket counts, and so does the semicolon.
:::
::::

:::machine{#fig-howmany spec="cd-02-howmany" depth="quick"}
:::

::::example{#ex-text view="row" level="easy" title="A semicolon that does not count" adds="signs inside quotes, and a backslash" depth="quick"}
Count the tokens in `printf("%d;\n", x);`.

:::step{why="Everything between the quotes belongs to the string."}
`printf`, `(`, the string, `,`, `x`, `)`, `;`
:::

:::answer
7 tokens
:::

:::machine{#fig-ex-text spec="cd-02-count-text" depth="quick"}
:::
::::

::::example{#ex-plus view="row" level="medium" title="Three plus signs" adds="longest match decides where touching signs are cut" depth="quick"}
How is `a+++b` cut?

:::step{why="+ could grow to ++, and ++ cannot grow to +++, because C has no such operator."}
The first piece behind a is `++`.
:::

:::step{why="One + is left before b."}
`a`, `++`, `+`, `b`
:::

:::answer
4 tokens. It means `(a++) + b`, never `a + (++b)`. For the second meaning you must write a blank.
:::

:::machine{#fig-ex-plus spec="cd-02-count-plus" depth="quick"}
:::
::::

::::example{#ex-for view="row" level="gate" title="A whole loop header" adds="a longer line, counted in groups" depth="quick"}
Count the tokens in `for(i=0;i<n;i++)`.

:::step{why="Count between the semicolons, then add the frame."}
`i = 0` gives 3, `i < n` gives 3, `i ++` gives 2.
:::

:::step{why="The frame is for, two brackets and two semicolons."}
5 more
:::

:::answer
$3 + 3 + 2 + 5 = 13$
:::

:::machine{#fig-ex-for spec="cd-02-count-for" depth="quick"}
:::
::::

:::pyq{id="cse-2000-a-1-18" view="row" title="Tokens in a printf" tests="ex-text" depth="quick"}
:::
:::practice{id="nx-cd-02-01-q01" view="row" title="Pointers and a comparison" depth="quick"}
:::
:::practice{id="nx-cd-02-01-q02" view="row" title="Which lines have equal counts?" depth="quick"}
:::

## Must the scanner look one character further?

**Picture it:** somebody dictates a phone number: “nine, eight, four…”. After each digit you do not know whether another one follows, so you wait.

After a full stop you know at once. Some words end by themselves, others end only when you have heard what comes next.

**Spot it:** “without looking at the next character”, or “needs lookahead”.

After each piece the scanner asks one question: **could this grow?** Only if a longer token starts with it, the next character is needed.

:::machine{#fig-grow spec="cd-02-grow" depth="quick"}
:::

:::trick{#trick-one-longer title="Name one longer token" depth="quick"}
Try to write a longer token that begins with the piece. If you find one, lookahead is needed. If there is none, it is not.

- **Works when:** you ask about one piece in one language.
- **Fails when:** you use the operators of another language. `<` followed by `>` is one token in Pascal and two in C.
- **Example:** `begin` may become `beginner`, so even a keyword needs the next character.
:::

::::example{#ex-grow level="easy" title="Four pieces of Pascal" depth="quick"}
Which of `end`, `<`, `<>` and `;` are surely complete without a look at the next character?

:::step{why="ending is a name, and <= is an operator."}
`end` and `<` could grow.
:::

:::step{why="No Pascal token starts with <> or with ; and goes on."}
`<>` and `;` are complete.
:::

:::answer
`<>` and `;`.
:::
::::

::::example{#ex-grow-c view="row" level="easy" title="The same signs in C" adds="C has longer operators than Pascal" depth="quick"}
In C, after `<` the scanner has read `<` again. Is `<<` complete?

:::step{why="C has the operator <<=, a shift with assignment."}
`<<` could grow.
:::

:::answer
No. The next character is needed. After `<<=` it is not.
:::

:::machine{#fig-ex-grow-c spec="cd-02-grow-c" depth="quick"}
:::
::::

::::example{#ex-grow-number view="row" level="medium" title="When does a number end?" adds="a number never knows that it is finished" depth="quick"}
In `x=10;`, how many of the four tokens need a look at the next character in C?

:::step{why="xs would be a name, == an operator, and 100 a number."}
`x`, `=` and `10` could grow.
:::

:::step{why="Nothing longer starts with a semicolon."}
`;` is complete.
:::

:::answer
3 of 4. The character that was looked at is put back and begins the next token.
:::

:::machine{#fig-ex-grow-number spec="cd-02-grow-num" depth="quick"}
:::
::::

::::example{#ex-never-grow view="row" level="gate" title="Complete at first sight" adds="sorting all kinds of tokens by the same question" depth="quick"}
Which kinds of C tokens can the scanner hand over without lookahead: keywords, names, whole numbers, strings, `;`?

:::step{why="A letter can follow a word, and a digit can follow a number."}
Keywords, names and numbers need it.
:::

:::step{why="The closing quote ends a string, whatever follows."}
Strings do not. Neither does `;`.
:::

:::answer
Strings and `;`.
:::
::::

:::pyq{id="cse-1995-a-13" view="row" title="begin, program and the sign for unequal" tests="ex-grow" depth="quick"}
:::
:::practice{id="nx-cd-02-01-q03" view="row" title="Surely complete in C" depth="quick"}
:::

## Is this a lexical error?

**Picture it:** a proofreader who knows the dictionary but no grammar. “Dog the bites” passes, since each word is fine. “D%g” does not. The scanner is this proofreader, only more generous: any run of letters counts as a good name.

**Spot it:** a line with several mistakes, and “find the lexical errors”.

A lexical error is a place where **no token at all** fits. Everything else passes the scanner.

:::machine{#fig-stuck spec="cd-02-stuck" depth="quick"}
:::

:::trick{#trick-three-only title="Only three things stop a scanner" depth="quick"}
Look for a strange character, a quote that never closes, and a comment that never closes. If there is none, the error is not lexical.

- **Works when:** a number and a name may touch, as in the usual exam model.
- **Fails when:** the question or a real compiler demands a blank between them. Then `2.5A` is a lexical error too.
- **Example:** `whle (x)` has none of the three: two good names and two brackets.
:::

::::example{#ex-stuck level="medium" title="Two mistakes, one lexical" depth="quick"}
Which mistakes in `whle (x = 5 @ 3)` does the scanner report?

:::step{why="whle is a name, and x = 5 is a row of tokens."}
Nothing up to 5.
:::

:::step{why="No C token starts with @, and it does not stand inside quotes."}
At `@` the scanner is stuck.
:::

:::answer
Only `@`. To go on, a scanner usually throws such characters away until a token fits again (**panic mode**).
:::
::::

::::example{#ex-dollar view="row" level="easy" title="$ and ?" adds="a rare sign is not a wrong sign" depth="quick"}
Which line has a lexical error in C: `a = b $ c;` or `a = b ? c : d;`?

:::step{why="? and : form the conditional operator, and each is a token."}
The second line is fine.
:::

:::step{why="$ starts no token of standard C."}
The scanner stops at `$`.
:::

:::answer
The first one.
:::

:::machine{#fig-ex-dollar spec="cd-02-stuck-hash" depth="quick"}
:::
::::

::::example{#ex-open-quote view="row" level="medium" title="A quote inside quotes" adds="which quote closes which" depth="quick"}
Which line has a lexical error: `c = 'a;` or `c = "it's";`?

:::step{why="Between double quotes a single quote is a character like any other."}
The second line has 4 tokens.
:::

:::step{why="The single quote of the first line is never closed."}
No token fits.
:::

:::answer
The first one.
:::

:::machine{#fig-ex-open-quote spec="cd-02-stuck-quote" depth="quick"}
:::
::::

::::example{#ex-pascal view="row" level="gate" title="Wrong for the parser, fine for the scanner" adds="= in place of := is a good token" depth="quick"}
In Pascal, how many lexical errors has `if a > 1, then b = 2`?

:::step{why="A comma is a token of Pascal. It only stands at a wrong place."}
The comma before `then`: no lexical error.
:::

:::step{why="It is the token that tests for equality. The writer meant :=, but the scanner cannot know."}
The `=` after `b`: no lexical error.
:::

:::answer
None. The parser reports both. In `a := b & c` the sign `&` would stop the scanner.
:::

:::machine{#fig-ex-pascal spec="cd-02-stuck-pascal" depth="quick"}
:::
::::

:::pyq{id="cse-1995-b-58-b" view="row" title="Lexical errors in a Pascal line" tests="ex-pascal" depth="quick"}
:::

:::note{#note-number-name title="What about 2.5A?" depth="quick"}
In the usual exam model it is cut into `2.5` and `A`, as in GATE 2026. Standard Pascal wants a blank there, so some answers to GATE 1995 count one lexical error. Say in your answer which rule you use.
:::

:::practice{id="nx-cd-02-01-q04" view="row" title="Which lines stop the scanner?" depth="quick"}
:::

## Languages that ignore spaces

**Picture it:** GODISNOWHERE. Is it “God is now here” or “God is nowhere”? Without blanks you must read on before you can cut. Early FORTRAN programs were typed on punched cards, and the language ignored blanks. So its scanner had exactly this trouble.

**Spot it:** a FORTRAN statement with `DO`, and a comma or a dot.

In FORTRAN 77 blanks mean nothing, and no word is reserved. So `DO 10 I` may be one long name.

:::machine{#fig-fortran spec="cd-02-fortran" depth="quick"}
:::

:::trick{#trick-comma title="Search for the comma" depth="quick"}
Strike out all blanks. A comma behind the = sign, outside brackets, makes it a `DO` loop. Without it, everything before = is one name.

- **Works when:** the statement begins with `DO` and a number.
- **Fails when:** the comma stands inside brackets, as in `DO 7 J = A(1,2)`. It only separates two indices.
- **Example:** `DO 10 I = 1.25` is `DO10I = 1.25`: 3 tokens.
:::

::::example{#ex-fortran level="medium" title="A dot against a comma" depth="quick"}
How many tokens have `DO 10 I = 1.25` and `DO 10 I = 1,25`?

:::step{why="A dot belongs to the number, so there is only one value."}
`DO10I`, `=`, `1.25`
:::

:::step{why="A comma separates the first and the last value of a loop."}
`DO`, `10`, `I`, `=`, `1`, `,`, `25`
:::

:::answer
3 and 7. The scanner knows where the first token ends only when it sees the dot or the comma.
:::
::::

::::example{#ex-fortran-name view="row" level="easy" title="A loop, or a long name?" adds="no comma and no dot at all" depth="quick"}
How many tokens has `DO 5 K = 3`?

:::step{why="A loop needs two values, and there is only one."}
It is an assignment to the name `DO5K`.
:::

:::answer
3 tokens. With `3, 9` it would be a loop with 7 tokens.
:::

:::machine{#fig-ex-fortran-name spec="cd-02-fortran-name" depth="quick"}
:::
::::

::::example{#ex-fortran-if view="row" level="medium" title="IF as a variable" adds="keywords are not reserved" depth="quick"}
Is `IF = THEN + 1` a valid FORTRAN 77 statement?

:::step{why="No word is reserved. What stands before a single = in an assignment is a name."}
`IF` and `THEN` are variables here.
:::

:::answer
Yes: 5 tokens. In C the word `if` could never be a name.
:::

:::machine{#fig-ex-fortran-if spec="cd-02-fortran-if" depth="quick"}
:::
::::

::::example{#ex-fortran-array view="row" level="gate" title="A comma that does not count" adds="commas inside brackets" depth="quick"}
How many tokens has `DO 7 J = A(1,2)`?

:::step{why="The comma is inside the brackets: it separates two indices."}
No loop. The first name is `DO7J`.
:::

:::step{why="Now count: DO7J, =, A, (, 1, the comma, 2, )."}
8 tokens
:::

:::answer
8 tokens. With `,9` behind it, a loop begins: 12 tokens.
:::

:::machine{#fig-ex-fortran-array spec="cd-02-fortran-array" depth="quick"}
:::
::::

:::pyq{id="cse-1999-a-39" view="row" title="Tokens in a DO statement" tests="ex-fortran" depth="quick"}
:::
:::pyq{id="cse-1993-a-1-4" view="row" title="Which statements are valid?" tests="ex-fortran-if" depth="quick"}
:::
:::practice{id="nx-cd-02-01-q05" view="row" title="Two FORTRAN lines" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Always the longest piece. A string is one token, a comment is none, `&i` is two.
- Lookahead is needed when a longer token starts with the piece. Names and keywords always need it.
- Lexical error: strange character, open quote, open comment. A misspelt word is a good name.
- FORTRAN: strike the blanks, then look for a comma outside brackets.
:::

Next: [how a scanner is built](lesson:scanner).
