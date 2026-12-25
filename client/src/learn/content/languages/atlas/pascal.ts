import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const pascal: AtlasLanguage = {
  ready: true,
  version: 'Free Pascal 3.2',
  line: 'Made for teaching: words instead of signs, and every type written down.',
  about: {
    why: 'Niklaus Wirth made it around 1970 to teach clear programming. ALGOL, its model, was hard to compile and little used.',
    use: 'School courses, and desktop programs built with Delphi or Lazarus.',
    not: 'Websites, data science and new team projects: fewer people know it, and fewer libraries are written for it.',
  },
  docs: [
    { label: 'Free Pascal language reference', href: 'https://www.freepascal.org/docs-html/current/ref/ref.html' },
    { label: 'Its standard library', href: 'https://www.freepascal.org/docs-html/current/rtl/index.html' },
    { label: 'Where Pascal came from', href: 'https://wiki.lazarus.freepascal.org/Pascal_History' },
  ],
  stops: {
    'pl-arrays': {
      note: 'A fixed array may start at any number. A dynamic one starts at 0 and grows with `SetLength`.',
      code: `program Arrays;
var
  Marks: array[1..3] of Integer = (3, 1, 4);
  List: array of Integer;
  N: Integer;
begin
  Marks[1] := 10;
  WriteLn(Marks[1], ' ', Length(Marks));

  List := [3, 1, 4];
  SetLength(List, 4);
  List[3] := 5;
  for N in List do
    Write(N, ' ');
  WriteLn;
  WriteLn(Low(List), ' to ', High(List));
end.`,
      out: `10 3
3 1 4 5 
0 to 3`,
    },
    'pl-grids': {
      note: 'One type holds rows and columns: `array[1..2, 1..3]`. It is one block of memory.',
      code: `program Grids;
var
  Grid: array[1..2, 1..3] of Integer;
  Row, Col: Integer;
begin
  for Row := 1 to 2 do
    for Col := 1 to 3 do
      Grid[Row, Col] := Row * 10 + Col;

  for Row := 1 to 2 do
  begin
    for Col := 1 to 3 do
      Write(Grid[Row, Col], ' ');
    WriteLn;
  end;
  WriteLn(SizeOf(Grid) div SizeOf(Integer));
end.`,
      out: `11 12 13 
21 22 23 
6`,
    },
    'pl-strings': {
      note: '`Copy(s, 5, 5)`: from the 5th character, five of them. The rest is in the unit `SysUtils`.',
      code: `program Strings;
{$mode objfpc}{$H+}
uses
  SysUtils;
var
  S, Part: string;
begin
  S := 'red,green,blue';
  WriteLn(Copy(S, 5, 5));
  WriteLn(Pos('green', S));
  WriteLn(UpperCase(S));
  WriteLn(StringReplace(S, 'red', 'pink', []));
  for Part in S.Split([',']) do
    Write(Part, ' ');
  WriteLn;
  WriteLn('a' + '-' + 'b');
end.`,
      out: `green
5
RED,GREEN,BLUE
pink,green,blue
red green blue 
a-b`,
    },
    'pl-maps-sets': {
      note: 'Small sets are built in, with `in`, `+` and `*`. Maps come from a unit and are named with their types.',
      code: `program MapsAndSets;
{$mode objfpc}
uses
  fgl;
type
  TCounts = specialize TFPGMap<string, Integer>;
var
  Counts: TCounts;
  Vowels: set of Char = ['a', 'e', 'i', 'o', 'u'];
begin
  Counts := TCounts.Create;
  Counts['tea'] := 1;
  Counts['milk'] := 1;
  Counts['tea'] := Counts['tea'] + 1;
  WriteLn(Counts['tea'], ' ', Counts.Count);
  WriteLn(Counts.IndexOf('sugar'));
  Counts.Free;

  WriteLn('e' in Vowels);
  WriteLn('x' in Vowels + ['x', 'y']);
end.`,
      out: `2 2
-1
TRUE
TRUE`,
    },
    'pl-iteration': {
      note: '`for … in` walks through anything. There is no built-in map or filter: write the loop.',
      code: `program Iteration;
var
  Nums: array[0..3] of Integer = (1, 2, 3, 4);
  N, I, Sum: Integer;
  C: Char;
begin
  Sum := 0;
  for N in Nums do
    if not Odd(N) then
      Sum := Sum + N * N;
  WriteLn(Sum);

  for I := Low(Nums) to High(Nums) do
    Write(I, ':', Nums[I], ' ');
  WriteLn;

  for C in 'abc' do
    Write(C, '.');
  WriteLn;
end.`,
      out: `20
0:1 1:2 2:3 3:4 
a.b.c.`,
    },
    'pl-conditions': {
      note: 'Put brackets around each comparison: `and` and `or` bind tighter than `<` and `=`.',
      code: `program Conditions;
var
  Age: Integer;
  Name: string;
begin
  Age := 16;
  WriteLn((Age >= 13) and (Age <= 19));
  WriteLn(Age <> 18);
  WriteLn(not (Age = 16));
  Name := '';
  if Name = '' then
    WriteLn('nobody');
end.`,
      out: `TRUE
TRUE
FALSE
nobody`,
    },
    'pl-if': {
      note: 'No semicolon before the `else` of an `if`; in a `case` it is fine. `case` takes values and ranges, without `break`.',
      code: `program Choices;
var
  Marks: Integer;
begin
  Marks := 72;
  if Marks >= 40 then
    WriteLn('pass')
  else
    WriteLn('fail');

  case Marks of
    90..100: WriteLn('A');
    60..89: WriteLn('B');
  else
    WriteLn('C');
  end;
end.`,
      out: `pass
B`,
    },
    'pl-loops': {
      note: '`for` counts by one, up or `downto`. `repeat … until` runs at least once and stops when true.',
      code: `program Loops;
var
  I, N: Integer;
begin
  for I := 1 to 3 do
    WriteLn(I);

  for I := 1 to 5 do
  begin
    if I = 2 then Continue;
    if I = 4 then Break;
    WriteLn('n = ', I);
  end;

  N := 20;
  repeat
    N := N div 2;
  until N <= 3;
  WriteLn(N);
end.`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`Write` stays on the line, `WriteLn` ends it. `StringOfChar` repeats a character.',
      code: `program Patterns;
var
  Row, Col: Integer;
begin
  for Row := 1 to 4 do
    WriteLn(StringOfChar('*', Row));

  for Row := 1 to 3 do
  begin
    for Col := 1 to Row do
      Write(Col, ' ');
    WriteLn;
  end;
end.`,
      out: `*
**
***
****
1 
1 2 
1 2 3 `,
    },
    'pl-debugging': {
      note: `The numbers are line and column. The types don't fit, so no program is made.`,
      code: `program Debugging;
{$mode objfpc}

function Total(A, B: Integer): Integer;
begin
  Result := A + B;
end;

begin
  WriteLn(Total(10, 20));
  WriteLn(Total(10, '20'));
end.`,
      err: `main.pas(11,25) Error: Incompatible type for arg no. 2: Got "Constant String", expected "LongInt"
main.pas(13) Fatal: There were 1 errors compiling module, stopping
Fatal: Compilation aborted
Error: /usr/bin/ppcx64 returned an error exitcode`,
    },
    'pl-errors': {
      note: 'Catching and cleaning up are two separate blocks: `try … except` and `try … finally`.',
      code: `program Errors;
{$mode objfpc}
uses
  SysUtils;

procedure Check(const Text: string);
begin
  try
    try
      WriteLn(StrToInt(Text));
    except
      on E: EConvertError do
        WriteLn('Problem: ', E.Message);
    end;
  finally
    WriteLn('checked ', Text);
  end;
end;

begin
  Check('20'); Check('abc');
end.`,
      out: `20
checked 20
Problem: "abc" is an invalid integer
checked abc`,
    },
    'pl-files': {
      note: 'Tie a name to a file with `Assign`; `Rewrite` starts it empty, `Reset` opens it for reading.',
      code: `program Files;
uses
  SysUtils;
var
  F: TextFile;
  Line: string;
begin
  Assign(F, 'notes.txt');
  Rewrite(F);
  WriteLn(F, 'first line');
  WriteLn(F, 'second line');
  Close(F);
  Reset(F);
  while not Eof(F) do
  begin
    ReadLn(F, Line);
    WriteLn(UpperCase(Line));
  end;
  Close(F);
  DeleteFile('notes.txt');
  WriteLn(FileExists('notes.txt'));
end.`,
      out: `FIRST LINE
SECOND LINE
FALSE`,
    },
    'pl-functions': {
      note: `A \`function\` gives a value back, a \`procedure\` doesn't. The answer goes into \`Result\`, or without \`{$mode objfpc}\` into the function's own name.`,
      code: `program Functions;
{$mode objfpc}

function Area(Width: Integer; Height: Integer = 1): Integer;
begin
  Result := Width * Height;
end;

procedure Greet(const Name: string);
begin
  WriteLn('Hello, ', Name, '!');
end;

begin
  WriteLn(Area(3, 4));
  WriteLn(Area(3));
  Greet('Asha');
end.`,
      out: `12
3
Hello, Asha!`,
    },
    'pl-scope': {
      note: 'A function may hold functions of its own, and they see its variables.',
      code: `program Scope;
{$mode objfpc}

function Bill(Price: Integer): Integer;
var
  Total: Integer;

  procedure AddTax;
  begin
    Total := Total + Price div 10;
  end;

begin
  Total := Price;
  AddTax;
  Result := Total;
end;

begin
  WriteLn(Bill(200));
end.`,
      out: '220',
    },
    'pl-passing': {
      note: 'You get a copy, even of a whole fixed array, unless the parameter says `var`. A dynamic array whose type has a name is shared.',
      code: `program Passing;
type
  TThree = array[1..3] of Integer;
var
  Numbers: TThree = (1, 2, 3);

procedure ChangeCopy(List: TThree);
begin
  List[1] := 99;
  WriteLn('inside ', List[1]);
end;
procedure Change(var List: TThree);
begin
  List[1] := 99;
end;

begin
  ChangeCopy(Numbers);
  WriteLn(Numbers[1]);
  Change(Numbers);
  WriteLn(Numbers[1]);
end.`,
      out: `inside 99
1
99`,
    },
    'pl-recursion': {
      note: 'Choose a large type: `Int64` holds 20!, but 21! no longer fits.',
      code: `program Recursion;
{$mode objfpc}

function Factorial(N: Integer): Int64;
begin
  if N <= 1 then
    Result := 1
  else
    Result := N * Factorial(N - 1);
end;

begin
  WriteLn(Factorial(5));
  WriteLn(Factorial(20));
end.`,
      out: `120
2432902008176640000`,
    },
    'pl-closures': {
      note: `\`@Twice\` takes a function as a value. In 3.2 it can't carry variables along; an object can.`,
      code: `program FunctionValues;
{$mode objfpc}
type
  TChange = function(N: Integer): Integer;

function Twice(N: Integer): Integer;
begin
  Result := N * 2;
end;

procedure Show(const List: array of Integer; Change: TChange);
var
  N: Integer;
begin
  for N in List do
    Write(Change(N), ' ');
  WriteLn;
end;

begin
  Show([1, 2, 3], @Twice);
end.`,
      out: '2 4 6 ',
    },
    'pl-memory': {
      note: '`^Integer` is a pointer. `New` takes memory and `Dispose` gives it back: that part is your job.',
      code: `program Memory;
type
  PNumber = ^Integer;
var
  A, B: PNumber;
  X, Y: array of Integer;
begin
  New(A);
  A^ := 1;
  B := A;
  B^ := 99;
  WriteLn(A^);
  Dispose(A);

  X := [1, 2, 3];
  Y := X;
  Y[0] := 99;
  WriteLn(X[0]);
  Y := Copy(X);
  Y[0] := 5;
  WriteLn(X[0]);
end.`,
      out: `99
99
99`,
    },
    'pl-structs': {
      note: 'A `record` groups fields, and `:=` copies all of it. An enum is a list of names in brackets.',
      code: `program Records;
type
  TLevel = (Beginner, Expert);
  TStudent = record
    Name: string;
    Level: TLevel;
  end;
var
  Asha, Later: TStudent;
begin
  Asha.Name := 'Asha';
  Asha.Level := Beginner;
  Later := Asha;
  Later.Level := Expert;
  WriteLn(Asha.Name, ' ', Asha.Level);
  WriteLn(Later.Name, ' ', Later.Level);
  WriteLn(Ord(Expert));
end.`,
      out: `Asha Beginner
Asha Expert
1`,
    },
    'pl-modules': {
      note: 'A module is a `unit`. `interface` says what others may use, `implementation` has the code.',
      code: `program Main;
uses
  Greeting;
begin
  WriteLn(Hello('Asha'));
end.`,
      files: [{ name: 'greeting.pas', code: `unit Greeting;

interface

function Hello(const Name: string): string;

implementation

function Hello(const Name: string): string;
begin
  Hello := 'Hello, ' + Name + '!';
end;

end.` }],
      out: 'Hello, Asha!',
    },
    'pl-testing': {
      note: '`{$assertions on}` switches `Assert` on. FPCUnit is the test library that comes with it.',
      code: `program Testing;
{$mode objfpc}
{$assertions on}

function IsLeap(Year: Integer): Boolean;
begin
  Result := (Year mod 4 = 0) and (Year mod 100 <> 0)
    or (Year mod 400 = 0);
end;

begin
  Assert(IsLeap(2028), '2028 is a leap year');
  Assert(not IsLeap(1900), '1900 is not');
  Assert(IsLeap(2000), '2000 is one');
  WriteLn('3 tests passed');
end.`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: an array of records, a loop to find the item, a loop to print.',
      code: `program Expenses;
{$mode objfpc}
type
  TRow = record
    Item: string;
    Sum: Integer;
  end;
var
  Rows: array of TRow;
  Line, Item: string;
  Price, Code, I, Total: Integer;
begin
  Rows := nil;
  Total := 0;
  while not Eof do
  begin
    ReadLn(Line);
    Item := Copy(Line, 1, Pos(' ', Line) - 1);
    Val(Copy(Line, Pos(' ', Line) + 1, 9), Price, Code);
    if Code <> 0 then Continue;
    I := 0;
    while (I < Length(Rows)) and (Rows[I].Item <> Item) do
      Inc(I);
    if I = Length(Rows) then
    begin
      SetLength(Rows, I + 1);
      Rows[I].Item := Item;
      Rows[I].Sum := 0;
    end;
    Inc(Rows[I].Sum, Price);
    Inc(Total, Price);
  end;
  for I := 0 to High(Rows) do
    WriteLn(Rows[I].Item:6, Rows[I].Sum:5);
  WriteLn('Total: ', Total);
end.`,
      in: `tea 10
bus 25
tea 20`,
      out: `   tea   30
   bus   25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: strings count from 1 and dynamic arrays from 0. Ask `Low` and `High` instead of guessing.',
      code: `program Trap;
{$mode objfpc}{$H+}
var
  Word: string;
  List: array of Char;
begin
  Word := 'tea';
  List := ['t', 'e', 'a'];
  WriteLn(Word[1], ' ', List[1]);
  WriteLn(Low(Word), ' ', Low(List));
end.`,
      out: `t e
1 0`,
    },
    'pl-first-program': {
      note: 'The program stands between `begin` and `end.`, with a full stop at the very end.',
      code: `program Hello;
begin
  WriteLn('Hello, Nexora!');
end.`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: 'Listed before `begin`, each with its type. `:=` gives a value, `=` compares. Capitals make no difference.',
      code: `program Variables;
const
  City = 'Pune';
var
  Name: string;
  Age: Integer;
begin
  Name := 'Asha';
  Age := 19;
  Age := Age + 1;
  WriteLn(Name, ' is ', Age);
  WriteLn(City);
end.`,
      out: `Asha is 20
Pune`,
    },
    'pl-numbers': {
      note: '`/` always gives a decimal; `div` and `mod` are for whole numbers. Too large a value starts again below zero.',
      code: `program Numbers;
var
  Big: LongInt;
begin
  WriteLn(7 div 2);
  WriteLn(7 / 2:0:2);
  WriteLn(-7 mod 3);
  WriteLn(Round(2.5), ' ', Trunc(2.9));
  Big := High(LongInt);
  Big := Big + 1;
  WriteLn(Big);
end.`,
      out: `3
3.50
-1
2 2
-2147483648`,
    },
    'pl-bits': {
      note: '`and`, `or` and `xor` work on the bits when both sides are numbers. `%110` is a binary number.',
      code: `program Bits;
var
  A, B: Integer;
begin
  A := %110;
  B := %011;
  WriteLn(BinStr(A and B, 3));
  WriteLn(BinStr(A or B, 3));
  WriteLn(BinStr(A xor B, 3));
  WriteLn(1 shl 4);
end.`,
      out: `010
111
101
16`,
    },
    'pl-text': {
      note: 'Text stands in single quotes, and the first character is number 1. `Length` counts bytes.',
      code: `program TextDemo;
{$codepage utf8}
var
  Word: UTF8String;
  Lang: string;
begin
  Word := 'नदी';
  WriteLn(Length(Word));
  WriteLn(Length(UTF8Decode(Word)));
  WriteLn(Ord('A'));
  WriteLn(Chr(98));
  Lang := 'Pascal';
  WriteLn(Lang[1]);
end.`,
      out: `9
3
65
b
P`,
    },
    'pl-input-output': {
      note: '`ReadLn` fills the variables you name and turns the text into their type.',
      code: `program InputOutput;
var
  Name: string;
  A, B: Integer;
begin
  ReadLn(Name);
  ReadLn(A, B);
  WriteLn('Hello, ', Name, '!');
  WriteLn('Sum: ', A + B);
  WriteLn(A / 2:0:2);
end.`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default pascal
