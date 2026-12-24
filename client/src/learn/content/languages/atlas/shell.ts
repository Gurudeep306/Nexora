import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const shell: AtlasLanguage = {
  ready: true,
  version: 'Bash 5.2',
  line: 'The language of the terminal: it starts other programs and connects them.',
  about: {
    why: 'Typing the same commands every day is slow and goes wrong. A script keeps them in a file, and that file is a new command.',
    use: 'Installing software, backups, servers, and the steps that build and test a project.',
    not: 'Long scripts, decimals or records. After about a hundred lines, Python is easier to keep correct.',
  },
  docs: [
    { label: 'Bash reference manual', href: 'https://www.gnu.org/software/bash/manual/bash.html' },
    { label: 'ShellCheck wiki', href: 'https://www.shellcheck.net/wiki/' },
    { label: 'What a shell is', href: 'https://www.gnu.org/software/bash/manual/html_node/What-is-a-shell_003f.html' },
  ],
  stops: {
    'pl-arrays': {
      note: 'Write `"${list[@]}"` with the quotes, or items with a space fall apart.',
      code: `nums=(3 1 4)
nums+=(5)
echo "\${nums[0]} \${nums[-1]}"
echo "\${#nums[@]}"
echo "[\${nums[99]}]"
echo "\${nums[@]:1:2}"

names=("Asha Rao" "Ravi")
for name in "\${names[@]}"; do echo "- $name"; done`,
      out: `3 5
4
[]
1 4
- Asha Rao
- Ravi`,
    },
    'pl-grids': {
      note: `Lists can't hold lists. A map with the key \`row,column\` does the same job.`,
      code: `declare -A grid
for r in 0 1; do
  for c in 0 1 2; do grid[$r,$c]=0; done
done

grid[0,1]=5
for r in 0 1; do
  echo "\${grid[$r,0]} \${grid[$r,1]} \${grid[$r,2]}"
done`,
      out: `0 5 0
0 0 0`,
    },
    'pl-strings': {
      note: 'Changes happen inside `${ }`: cut, replace, change case.',
      code: `s="red,green,blue"
echo "\${s:4:5}"
echo "\${s^^}"
echo "\${s/red/pink}"
echo "\${s#*,}"
echo "\${s%%,*}"
IFS=, read -ra parts <<< "$s"
echo "\${#parts[@]} parts, first: \${parts[0]}"`,
      out: `green
RED,GREEN,BLUE
pink,green,blue
green,blue
red
3 parts, first: red`,
    },
    'pl-maps-sets': {
      note: '`declare -A` makes a map. Its order is not fixed, so sort what you print.',
      code: `declare -A counts
for w in tea milk tea; do
  ((counts[$w]++))
done

for w in "\${!counts[@]}"; do
  echo "$w: \${counts[$w]}"
done | sort

[[ -v counts[sugar] ]] || echo "no sugar"
printf '%s\\n' 1 2 2 3 | sort -u | wc -l`,
      out: `milk: 1
tea: 2
no sugar
3`,
    },
    'pl-iteration': {
      note: `The pipe \`|\` is the shell's own chain: each program hands its lines to the next.`,
      code: `printf '%s\\n' tea milk bread butter |
  grep b |
  tr a-z A-Z |
  sort

seq 1 4 | awk '$1 % 2 == 0 { sum += $1 * $1 } END { print sum }'`,
      out: `BREAD
BUTTER
20`,
    },
    'pl-conditions': {
      note: 'A condition is a command that works (0) or fails. `(( ))` is for numbers, `[[ ]]` for text.',
      code: `age=16
if ((age >= 13 && age <= 19)); then echo "teenager"; fi
if [[ "abc" == a* ]]; then echo "starts with a"; fi
if [[ ! -e nothing.txt ]]; then echo "no such file"; fi

name=""
[[ -z $name ]] && echo "empty"
echo "\${name:-nobody}"
true; echo $?
false; echo $?`,
      out: `teenager
starts with a
no such file
empty
nobody
0
1`,
    },
    'pl-if': {
      note: '`if … then … fi`, and `case … esac`: the end is the word written backwards.',
      code: `marks=72
if ((marks >= 90)); then
  echo "A"
elif ((marks >= 60)); then
  echo "B"
else
  echo "C"
fi

case "photo.jpg" in
  *.png | *.jpg) echo "a picture" ;;
  *) echo "something else" ;;
esac`,
      out: `B
a picture`,
    },
    'pl-loops': {
      note: '`for` walks over words. `{1..3}` is written out before the loop starts.',
      code: `for i in {1..3}; do
  echo "$i"
done

for ((n = 5; n > 0; n--)); do
  ((n == 4)) && continue
  ((n == 2)) && break
  echo "n = $n"
done

n=20
while ((n > 3)); do n=$((n / 2)); done
echo "$n"`,
      out: `1
2
3
n = 5
n = 3
2`,
    },
    'pl-patterns': {
      note: 'Grow the row by one star each time round. `echo -n` stays on the line.',
      code: `row=""
for i in {1..4}; do
  row+="*"
  echo "$row"
done

for ((r = 1; r <= 3; r++)); do
  for ((c = 1; c <= r; c++)); do echo -n "$c "; done
  echo
done`,
      out: `*
**
***
****
1 
1 2 
1 2 3 `,
    },
    'pl-debugging': {
      note: `An error doesn't stop the script. Start with \`set -u\`, so at least a misspelled name does.`,
      code: `#!/bin/bash
price=20
ehco "starting"
echo "still going"

set -u
echo "$((price * 3))"
echo "$pirce"
echo "never printed"`,
      out: `still going
60`,
      err: `main.sh: line 3: ehco: command not found
main.sh: line 8: pirce: unbound variable`,
    },
    'pl-errors': {
      note: 'No exceptions: each command leaves a number in `$?`, and 0 means it worked.',
      code: `read_age() {
  if [[ ! $1 =~ ^[0-9]+$ ]]; then
    echo "not a number: $1"
    return 1
  fi
  echo "$1"
}

read_age 20
read_age abc || echo "it failed with $?"

if ! age=$(read_age x1); then
  echo "Problem: $age"
fi`,
      out: `20
not a number: abc
it failed with 1
Problem: not a number: x1`,
    },
    'pl-files': {
      note: '`>` writes a new file, `>>` adds to it, `<` reads. The shell opens and closes for you.',
      code: `echo "first line" > notes.txt
echo "second line" >> notes.txt

while read -r line; do
  echo "\${line^^}"
done < notes.txt

wc -l < notes.txt
rm notes.txt
[[ -e notes.txt ]] || echo "gone"`,
      out: `FIRST LINE
SECOND LINE
2
gone`,
    },
    'pl-functions': {
      note: 'Arguments arrive as `$1`, `$2`. A function prints its answer, and `$( )` catches it.',
      code: `area() {
  local width=$1 height=\${2:-1}
  echo $((width * height))
}

area 3 4
result=$(area 3)
echo "result: $result"

is_even() { (($1 % 2 == 0)); }
is_even 4 && echo "4 is even"`,
      out: `12
result: 3
4 is even`,
    },
    'pl-scope': {
      note: 'Everything is global, also inside a function, unless you write `local`. Lines in `( )` work on a copy.',
      code: `total=10
change() {
  local total=99
  leaked="still here"
  echo "inside: $total"
}

change
echo "outside: $total"
echo "$leaked"
(total=0)
echo "after ( ): $total"`,
      out: `inside: 99
outside: 10
still here
after ( ): 10`,
    },
    'pl-passing': {
      note: 'A function gets copies of the text. To change a list, pass its name and use `local -n`.',
      code: `add_copy() {
  local list=("$@")
  list+=(4)
  echo "inside: \${#list[@]}"
}
add_item() {
  local -n list=$1
  list+=(4)
}

numbers=(1 2 3)
add_copy "\${numbers[@]}"
echo "after add_copy: \${#numbers[@]}"
add_item numbers
echo "after add_item: \${#numbers[@]}"`,
      out: `inside: 4
after add_copy: 3
after add_item: 4`,
    },
    'pl-recursion': {
      note: 'It works, but each `$( )` starts another process. Good for folders, slow for numbers.',
      code: `factorial() {
  local n=$1
  if ((n <= 1)); then
    echo 1
  else
    echo $((n * $(factorial $((n - 1)))))
  fi
}

factorial 5
factorial 20`,
      out: `120
2432902008176640000`,
    },
    'pl-closures': { none: `A function can't be a value or remember variables. Pass its name as text and call it: \`"$1" "$file"\`.` },
    'pl-memory': { none: 'Every value is text and gets copied; there are no objects to free. `local -n` only gives a variable a second name.' },
    'pl-structs': {
      note: 'There are no records. A map with field names comes closest.',
      code: `declare -A asha=([name]="Asha" [level]="beginner")
asha[level]="expert"
echo "\${asha[name]}: \${asha[level]}"

IFS=: read -r name level <<< "Ravi:beginner"
echo "$name: $level"`,
      out: `Asha: expert
Ravi: beginner`,
    },
    'pl-modules': {
      note: '`source` runs another file as if its lines stood here, so its functions stay.',
      code: `source ./greeting.sh

hello "Asha"
type -t hello`,
      files: [{ name: 'greeting.sh', code: `hello() {
  echo "Hello, $1!"
}` }],
      out: `Hello, Asha!
function`,
    },
    'pl-testing': {
      note: 'No test tool comes with it (Bats is popular). Compare the output and count.',
      code: `is_leap() {
  (($1 % 4 == 0 && $1 % 100 != 0 || $1 % 400 == 0))
}

failed=0
check() {
  if "$@"; then echo "ok $*"; else echo "FAIL $*"; failed=1; fi
}

check is_leap 2028
check is_leap 2000
check eval '! is_leap 1900'
exit "$failed"`,
      out: `ok is_leap 2028
ok is_leap 2000
ok eval ! is_leap 1900`,
    },
    'pl-projects': {
      note: 'An expense list: the shell reads and adds, `sort` puts the lines in order.',
      code: `declare -A totals
sum=0
while read -r item price; do
  ((totals[$item] += price))
  ((sum += price))
done

for item in "\${!totals[@]}"; do
  printf '%-6s %4d\\n' "$item" "\${totals[$item]}"
done | sort -k2 -nr
echo "Total: $sum"`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: without quotes, a value with a space becomes two words.',
      code: `file="my notes.txt"
count() { echo "$# argument(s)"; }

count $file
count "$file"

touch "$file"
rm "$file" && echo "deleted: $file"`,
      out: `2 argument(s)
1 argument(s)
deleted: my notes.txt`,
    },
    'pl-first-program': {
      note: 'The first line names the program that runs the file. `echo` is a command like any other.',
      code: `#!/bin/bash
echo "Hello, Nexora!"`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: 'No spaces around `=`. Reading needs `$`. Every value is text.',
      code: `name="Asha"
age=19
age=$((age + 1))
echo "$name is $age"
echo '$name is not filled in here'

readonly city="Pune"
echo "\${city}kar"`,
      out: `Asha is 20
$name is not filled in here
Punekar`,
    },
    'pl-numbers': {
      note: 'Sums go inside `$(( ))`, whole numbers only. For decimals, ask another program.',
      code: `echo $((7 / 2))
echo $((-7 / 2))
echo $((-7 % 3))
echo $((2 ** 10))
awk 'BEGIN { print 7 / 2 }'
echo 5 + 3`,
      out: `3
-3
-1
1024
3.5
5 + 3`,
    },
    'pl-bits': {
      note: 'The usual signs work inside `$(( ))`. `2#110` is a binary number.',
      code: `a=$((2#110))
b=$((2#011))
echo $((a & b))
echo $((a | b))
echo $((a ^ b))
echo $((1 << 4))`,
      out: `2
7
5
16`,
    },
    'pl-text': {
      note: '`${#word}` counts characters if the system is set to UTF-8, as most are. `wc -c` counts bytes.',
      code: `word="नदी"
echo "\${#word}"
printf '%s' "$word" | wc -c
printf '%d\\n' "'A"
printf '\\x62\\n'
echo "\${word:0:1}"`,
      out: `3
9
65
b
न`,
    },
    'pl-input-output': {
      note: '`read` fills variables from one line, split at the spaces. `-r` keeps `\\` as it is.',
      code: `read -r name
read -r a b
echo "Hello, $name!"
echo -n "Sum: "
echo $((a + b))
printf '%.2f\\n' 1.5`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default shell
