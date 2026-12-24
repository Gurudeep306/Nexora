import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const perl: AtlasLanguage = {
  ready: true,
  version: 'Perl 5.38',
  line: 'Made for text: patterns and quick scripts are built into the language.',
  about: {
    why: `In 1987 Larry Wall needed reports from many files that point to each other. The awk of that time couldn't do it, so he wrote a language.`,
    use: 'Log files, cleaning up text, server scripts that have run for years.',
    not: 'A new large project. Most teams now pick Python, and short Perl is hard for others to read.',
  },
  docs: [
    { label: 'Perl documentation', href: 'https://perldoc.perl.org/5.38.2/perl' },
    { label: 'perlstyle: the style guide', href: 'https://perldoc.perl.org/5.38.2/perlstyle' },
    { label: 'Where Perl came from', href: 'https://www.geos.ed.ac.uk/~bmg/software/Perl%20Books/prog/ch27_01.htm' },
  ],
  stops: {
    'pl-arrays': {
      note: 'One item is `$nums[0]`, with `$`, because it is one value. Past the end is `undef`.',
      code: `use v5.36;

my @nums = (3, 1, 4);
push @nums, 1, 5;
say "@nums";
say $nums[0], " ", $nums[-1];
say scalar @nums;
say pop @nums;
say defined $nums[99] ? "there" : "undef";
say "@nums[0 .. 1]";`,
      out: `3 1 4 1 5
3 5
5
5
undef
3 1`,
    },
    'pl-grids': {
      note: 'A grid is a list of references to rows. `[ (0) x 3 ]` makes a new row each time.',
      code: `use v5.36;

my @grid = map { [ (0) x 3 ] } 1..2;
$grid[0][1] = 5;
say "@$_" for @grid;

say scalar @grid, " rows, ", scalar @{ $grid[0] }, " columns";`,
      out: `0 5 0
0 0 0
2 rows, 3 columns`,
    },
    'pl-strings': {
      note: '`=~` tests or changes text with a pattern; `.` joins.',
      code: `use v5.36;

my $s = "red,green,blue";
say join " | ", split /,/, $s;
say substr($s, 4, 5);
say uc $s;
say "has blue" if $s =~ /blue/;

$s =~ s/red/pink/;
say $s . ",white";`,
      out: `red | green | blue
green
RED,GREEN,BLUE
has blue
pink,green,blue,white`,
    },
    'pl-maps-sets': {
      note: 'A map is a hash, `%counts`, in no fixed order: sort the keys. A set is a hash too.',
      code: `use v5.36;

my %counts;
$counts{$_}++ for qw(tea milk tea);
say "$_: $counts{$_}" for sort keys %counts;
say exists $counts{sugar} ? "yes" : "no sugar";

my %seen = map { $_ => 1 } (1, 2, 2, 3);
say scalar keys %seen;`,
      out: `milk: 1
tea: 2
no sugar
3`,
    },
    'pl-iteration': {
      note: '`map` and `grep` put the current item in `$_`. `grep` is filter.',
      code: `use v5.36;
use List::Util qw(sum reduce);

my @nums = (1, 2, 3, 4);
say sum map { $_ * $_ } grep { $_ % 2 == 0 } @nums;
say reduce { $a * $b } @nums;

while (my ($i, $n) = each @nums) {
    print "$i:$n ";
}
print "\\n";`,
      out: `20
24
0:1 1:2 2:3 3:4 `,
    },
    'pl-conditions': {
      note: '`==` compares numbers and `eq` compares text. `0`, `"0"`, `""` and `undef` are false.',
      code: `use v5.36;

my $age = 16;
say "teenager" if $age >= 13 && $age <= 19;
say "same text" if "abc" eq "abc";
say "same number" if "1.0" == 1;
say "0 is false" if !"0";

my $name;
say $name // "nobody";`,
      out: `teenager
same text
same number
0 is false
nobody`,
    },
    'pl-if': {
      note: 'It is `elsif`, without the second e. There is no `switch`: a chain or a map does it.',
      code: `use v5.36;

my $marks = 72;
if ($marks >= 90) {
    say "A";
} elsif ($marks >= 60) {
    say "B";
} else {
    say "C";
}

my %days = (6 => "Saturday", 7 => "Sunday");
say $days{6} // "a weekday";
say "well done" unless $marks < 60;`,
      out: `B
Saturday
well done`,
    },
    'pl-loops': {
      note: '`next` is continue and `last` is break. `1..3` includes the 3.',
      code: `use v5.36;

for my $i (1..3) {
    say $i;
}

for my $n (1..5) {
    next if $n == 2;
    last if $n == 4;
    say "n = $n";
}

my $n = 20;
$n = int($n / 2) while $n > 3;
say $n;`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`x` repeats text, so one loop draws the triangle.',
      code: `use v5.36;

say "*" x $_ for 1..4;

for my $row (1..3) {
    print "$_ " for 1..$row;
    print "\\n";
}`,
      out: `*
**
***
****
1 
1 2 
1 2 3 `,
    },
    'pl-debugging': {
      note: 'The message ends with the file and the line. Strict checks find the wrong name before anything runs.',
      code: `use v5.36;

my $total = 0;
for my $price (10, 20) {
    $totl += $price;
}
say $total;`,
      err: `Global symbol "$totl" requires explicit package name (did you forget to declare "my $totl"?) at main.pl line 5.
Execution of main.pl aborted due to compilation errors.`,
    },
    'pl-errors': {
      note: '`die` throws. `try` is built in; Perl 5.38 still calls it experimental, so the warning is off.',
      code: `use v5.36;
use feature "try";
no warnings "experimental::try";

sub read_age ($text) {
    die "not a number: $text\\n" if $text !~ /^\\d+$/;
    return $text;
}

for my $text ("20", "abc") {
    try { say read_age($text); }
    catch ($e) { print "Problem: $e"; }
}
say "still running";`,
      out: `20
Problem: not a number: abc
still running`,
    },
    'pl-files': {
      note: 'Opening gives a file handle. Always add `or die`: a failed `open` is silent otherwise.',
      code: `use v5.36;

open my $out, ">", "notes.txt" or die "Can't write: $!";
say $out "first line";
say $out "second line";
close $out;

open my $in, "<", "notes.txt" or die "Can't read: $!";
while (my $line = <$in>) {
    print uc $line;
}
close $in;
unlink "notes.txt";
say "gone" unless -e "notes.txt";`,
      out: `FIRST LINE
SECOND LINE
gone`,
    },
    'pl-functions': {
      note: '`sub` makes a function. With `v5.36`, its parameters go in brackets.',
      code: `use v5.36;

sub area ($width, $height = 1) {
    return $width * $height;
}

sub min_max (@nums) {
    my @sorted = sort { $a <=> $b } @nums;
    return ($sorted[0], $sorted[-1]);
}

say area(3, 4);
say area(3);
my ($min, $max) = min_max(4, 9, 2);
say "$min to $max";`,
      out: `12
3
2 to 9`,
    },
    'pl-scope': {
      note: '`my` lives until the end of its block. A second `my` inside is another variable.',
      code: `use v5.36;

my $total = 10;
{
    my $total = 99;
    say $total;
}
say $total;

for my $n (1, 2) {
    $total += $n;
}
say $total;`,
      out: `99
10
13`,
    },
    'pl-passing': {
      note: 'An array goes in as a list of values. Send `\\@list`, a reference, to change it.',
      code: `use v5.36;

sub add_copy (@list) { push @list, 4; return scalar @list }
sub add_item ($list) { push @$list, 4; return }

my @numbers = (1, 2, 3);
say add_copy(@numbers);
say "@numbers";

add_item(\\@numbers);
say "@numbers";`,
      out: `4
1 2 3
1 2 3 4`,
    },
    'pl-recursion': {
      note: 'Large results turn into floating point. `use bigint` keeps them exact.',
      code: `use v5.36;

sub factorial ($n) {
    return 1 if $n <= 1;
    return $n * factorial($n - 1);
}

say factorial(5);
say factorial(25);
{ use bigint; say factorial(25); }`,
      out: `120
1.5511210043331e+25
15511210043330985984000000`,
    },
    'pl-closures': {
      note: '`sub { … }` without a name is a value. Call it with `->()`.',
      code: `use v5.36;

sub counter {
    my $count = 0;
    return sub { return ++$count };
}

my $tick = counter();
$tick->();
$tick->();
say $tick->();

my $double = sub ($n) { $n * 2 };
say $double->(21);`,
      out: `3
42`,
    },
    'pl-memory': {
      note: '`=` copies a whole array. A `\\` reference shares it; what nobody refers to is freed at once.',
      code: `use v5.36;

my @list = (1, 2);
my @copy = @list;
my $same = \\@list;
push @$same, 3;
say "list: @list";
say "copy: @copy";
say "same place" if $same == \\@list;`,
      out: `list: 1 2 3
copy: 1 2
same place`,
    },
    'pl-structs': {
      note: 'A record is a hash behind a reference. No key is checked, so spell them with care.',
      code: `use v5.36;

my $asha = { name => "Asha", level => "beginner" };
$asha->{level} = "expert";
say "$asha->{name}: $asha->{level}";

my $copy = { %$asha, name => "Ravi" };
say "$copy->{name}: $copy->{level}";
say "original: $asha->{name}";

use constant { RED => 0, GREEN => 1 };
say GREEN;`,
      out: `Asha: expert
Ravi: expert
original: Asha
1`,
    },
    'pl-modules': {
      note: 'A package in its own `.pm` file. It has to end with a true value, by habit `1;`.',
      code: `use v5.36;
use lib ".";
use Greeting qw(hello);
use List::Util qw(max);

say hello("Asha");
say max(3, 9, 4);`,
      files: [{ name: 'Greeting.pm', code: `package Greeting;
use v5.36;
use Exporter "import";
our @EXPORT_OK = qw(hello);

sub hello ($name) { return "Hello, $name!" }

1;` }],
      out: `Hello, Asha!
9`,
    },
    'pl-testing': {
      note: 'Test::More comes with Perl. Every test prints `ok` or `not ok` and its name.',
      code: `use v5.36;
use Test::More;

sub is_leap ($year) {
    return ($year % 4 == 0 && $year % 100 != 0)
        || $year % 400 == 0;
}

ok is_leap(2028), "every fourth year";
ok !is_leap(1900), "not most centuries";
ok is_leap(2000), "every fourth century";
is 2 + 2, 4, "is compares two values";

done_testing;`,
      out: `ok 1 - every fourth year
ok 2 - not most centuries
ok 3 - every fourth century
ok 4 - is compares two values
1..4`,
    },
    'pl-projects': {
      note: 'An expense list: reading, splitting and adding up is what Perl was made for.',
      code: `use v5.36;

my %cost;
while (my $line = <STDIN>) {
    my ($item, $price) = split " ", $line;
    $cost{$item} += $price;
}

my $sum = 0;
for my $item (sort { $cost{$b} <=> $cost{$a} } keys %cost) {
    printf "%-6s %4d\\n", $item, $cost{$item};
    $sum += $cost{$item};
}
say "Total: $sum";`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: where you use a list decides what it gives. As one value, an array is its length.',
      code: `use v5.36;

my @items = ("tea", "milk", "bread");
my $count = @items;
my ($first) = @items;
say $count;
say $first;
say "there are " . @items;
say "they are @items";`,
      out: `3
tea
there are 3
they are tea milk bread`,
    },
    'pl-first-program': {
      note: '`use v5.36` switches on strict checks, warnings and `say`, which prints a line.',
      code: `use v5.36;

say "Hello, Nexora!";`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: 'The sign tells the kind: `$` one value, `@` a list, `%` a map. `my` makes the variable.',
      code: `use v5.36;

my $name = "Asha";
my $age  = 19;
$age += 1;
say "$name is $age";

$age = "twenty";
say $age;`,
      out: `Asha is 20
twenty`,
    },
    'pl-numbers': {
      note: '`/` keeps the part after the point; `int` cuts it off.',
      code: `use v5.36;

say 7 / 2;
say int(7 / 2);
say -7 % 3;
say 2**10;
say 0.1 + 0.2;
say 0.1 + 0.2 == 0.3 ? "equal" : "not equal";`,
      out: `3.5
3
2
1024
0.3
not equal`,
    },
    'pl-bits': {
      note: 'The signs are the usual ones on numbers. `%b` in `printf` writes binary.',
      code: `use v5.36;

my ($x, $y) = (0b110, 0b011);
printf "%b\\n", $x & $y;
printf "%b\\n", $x | $y;
printf "%b\\n", $x ^ $y;
say 1 << 4;`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: 'Without `use utf8`, text in the program counts as bytes, not characters.',
      code: `use v5.36;
use utf8;
binmode STDOUT, ":encoding(UTF-8)";

my $word = "नदी";
say length $word;
say ord "A";
say chr 98;
say substr($word, 0, 1);
{ no utf8; say length "नदी"; }`,
      out: `3
65
b
न
9`,
    },
    'pl-input-output': {
      note: '`<STDIN>` reads one line; `chomp` cuts off its line end.',
      code: `use v5.36;

chomp(my $name = <STDIN>);
my ($x, $y) = split " ", <STDIN>;
say "Hello, $name!";
print "Sum: ", $x + $y, "\\n";
printf "%.2f\\n", $x / 2;`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default perl
