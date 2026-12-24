import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const zig: AtlasLanguage = {
  ready: true,
  version: 'Zig 0.14',
  line: 'A small modern C: nothing hidden, memory by hand, and code that runs while it compiles.',
  about: {
    why: 'Andrew Kelley was writing music software and wanted a language more practical than C. He presented Zig in 2016.',
    use: 'Programs close to the machine: the TigerBeetle database, the Ghostty terminal, and building C projects.',
    not: 'Work that must run unchanged for years: Zig has no version 1.0 yet, and new versions still break old code.',
  },
  docs: [
    { label: 'Zig 0.14 language reference', href: 'https://ziglang.org/documentation/0.14.1/' },
    { label: `Zig's standard library`, href: 'https://ziglang.org/documentation/0.14.1/std/' },
    { label: 'Where Zig came from', href: 'https://andrewkelley.me/post/intro-to-zig.html' },
  ],
  stops: {
    'pl-arrays': {
      note: 'An array has a fixed length. A list that grows asks an allocator for memory, and you give it back.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const fixed = [_]i32{ 3, 1, 4 };
    try out.print("{d} {d}\\n", .{ fixed[0], fixed.len });
    try out.print("{any}\\n", .{fixed[1..3]});

    var list = std.ArrayList(i32).init(std.heap.page_allocator);
    defer list.deinit();
    try list.appendSlice(&fixed);
    try list.append(5);
    try out.print("{any}\\n", .{list.items});
    try out.print("{d}\\n", .{list.items.len});
}`,
      out: `3 3
{ 1, 4 }
{ 3, 1, 4, 5 }
4`,
    },
    'pl-grids': {
      note: `\`[2][3]i32\` reads from the left: 2 rows of 3. Memory isn't cleared unless you write a value.`,
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    var grid: [2][3]i32 = .{.{0} ** 3} ** 2;
    grid[0][1] = 5;
    for (grid) |row| {
        try out.print("{any}\\n", .{row});
    }
    const cells = grid.len * grid[0].len;
    try out.print("{d}\\n", .{cells});
}`,
      out: `{ 0, 5, 0 }
{ 0, 0, 0 }
6`,
    },
    'pl-strings': {
      note: 'The tools are in `std.mem` and `std.ascii`. A longer text needs memory: here a buffer `buf`.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const s = "red,green,blue";
    var parts = std.mem.splitScalar(u8, s, ',');
    while (parts.next()) |part| {
        try out.print("{s}\\n", .{part});
    }
    try out.print("{s}\\n", .{s[4..9]});
    try out.print("{?d}\\n", .{std.mem.indexOf(u8, s, "blue")});

    var buf: [40]u8 = undefined;
    const loud = std.ascii.upperString(&buf, s);
    try out.print("{s}\\n", .{loud});
    const words = .{ "a", "b" };
    const joined = try std.fmt.bufPrint(&buf, "{s}-{s}", words);
    try out.print("{s}\\n", .{joined});
}`,
      out: `red
green
blue
green
10
RED,GREEN,BLUE
a-b`,
    },
    'pl-maps-sets': {
      note: '`StringHashMap` has text keys, in no fixed order. A set is a map whose values are `void`.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const memory = std.heap.page_allocator;
    var counts = std.StringHashMap(u32).init(memory);
    defer counts.deinit();
    for ([_][]const u8{ "tea", "milk", "tea" }) |w| {
        const old = counts.get(w) orelse 0;
        try counts.put(w, old + 1);
    }
    try out.print("{?d}\\n", .{counts.get("tea")});
    try out.print("{?d}\\n", .{counts.get("sugar")});

    var seen = std.AutoHashMap(i32, void).init(memory);
    defer seen.deinit();
    for ([_]i32{ 3, 1, 2, 2 }) |n| try seen.put(n, {});
    try out.print("{d}\\n", .{seen.count()});
}`,
      out: `2
null
3`,
    },
    'pl-iteration': {
      note: 'No map or filter: loops do it. `for (a, 0..)` counts along, and `next()` ends with `null`.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const nums = [_]i32{ 1, 2, 3, 4 };
    var sum: i32 = 0;
    for (nums) |n| {
        if (@mod(n, 2) == 0) sum += n * n;
    }
    try out.print("{d}\\n", .{sum});

    for ([_][]const u8{ "a", "b" }, 0..) |item, i| {
        try out.print("{d} {s}\\n", .{ i, item });
    }
    var it = std.mem.window(i32, &nums, 2, 2);
    while (it.next()) |pair| {
        try out.print("{any}\\n", .{pair});
    }
}`,
      out: `20
0 a
1 b
{ 1, 2 }
{ 3, 4 }`,
    },
    'pl-conditions': {
      note: 'Words, not signs: `and`, `or`. `==` refuses text, so `std.mem.eql` compares it.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const age: u8 = 16;
    try out.print("{}\\n", .{age >= 13 and age <= 19});
    try out.print("{}\\n", .{age != 18});
    try out.print("{}\\n", .{!(age == 16)});

    const day = "sun";
    const same = std.mem.eql(u8, day, "sun");
    try out.print("{}\\n", .{same});
    const name: ?[]const u8 = null;
    try out.print("{s}\\n", .{name orelse "nobody"});
}`,
      out: `true
true
false
true
nobody`,
    },
    'pl-if': {
      note: '`if` and `switch` can give a value. A `switch` must cover every case and never falls through.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const marks: u8 = 72;
    if (marks >= 90) {
        try out.print("A\\n", .{});
    } else if (marks >= 60) {
        try out.print("B\\n", .{});
    } else {
        try out.print("C\\n", .{});
    }

    const grade = switch (marks) {
        90...100 => "top",
        60...89 => "good",
        else => "try again",
    };
    try out.print("{s}\\n", .{grade});
}`,
      out: `B
good`,
    },
    'pl-loops': {
      note: '`for` goes through a range or an array: `1..4` stops before 4. The value stands between `| |`.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    for (1..4) |i| {
        try out.print("{d}\\n", .{i});
    }
    for (1..6) |n| {
        if (n == 2) continue;
        if (n == 4) break;
        try out.print("n = {d}\\n", .{n});
    }

    var n: u32 = 20;
    while (n > 3) {
        n /= 2;
    }
    try out.print("{d}\\n", .{n});
}`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`"*" ** 9` repeats text while compiling. `[0..row]` then cuts off as much as the row needs.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const stars = "*" ** 9;
    for (1..5) |row| {
        try out.print("{s}\\n", .{stars[0..row]});
    }
    for (1..4) |row| {
        for (1..row + 1) |col| {
            if (col > 1) try out.print(" ", .{});
            try out.print("{d}", .{col});
        }
        try out.print("\\n", .{});
    }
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
      note: '`main.zig:11:32` is line 11, character 32. The notes below say what was expected, and where.',
      code: `const std = @import("std");

fn total(a: i32, b: i32) i32 {
    return a + b;
}

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    try out.print("{d}\\n", .{total(10, 20)});

    const sum = total(10, "20");
    try out.print("{d}\\n", .{sum});
}`,
      err: `main.zig:11:27: error: expected type 'i32', found '*const [2:0]u8'
    const sum = total(10, "20");
                          ^~~~
main.zig:3:21: note: parameter type declared here
fn total(a: i32, b: i32) i32 {
                    ^~~
referenced by:
    posixCallMainAndExit: /root/.cache/nexora-atlas/zig/lib/zig/std/start.zig:660:37
    _start: /root/.cache/nexora-atlas/zig/lib/zig/std/start.zig:468:40
    3 reference(s) hidden; use '-freference-trace=5' to see all references`,
    },
    'pl-errors': {
      note: 'An error is a value: `!u8` is a number or an error. `catch` handles it, `try` passes it on.',
      code: `const std = @import("std");

fn readAge(text: []const u8) !u8 {
    const age = try std.fmt.parseInt(u8, text, 10);
    if (age > 120) return error.TooOld;
    return age;
}

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    for ([_][]const u8{ "20", "abc", "200" }) |text| {
        const age = readAge(text) catch |err| {
            try out.print("{s}: {}\\n", .{ text, err });
            continue;
        };
        try out.print("{d}\\n", .{age});
    }
}`,
      out: `20
abc: error.InvalidCharacter
200: error.TooOld`,
    },
    'pl-files': {
      note: '`defer` closes the file at the end of the block, also after an error.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const dir = std.fs.cwd();
    {
        const file = try dir.createFile("notes.txt", .{});
        defer file.close();
        try file.writeAll("first line\\nsecond line\\n");
    }

    var buf: [100]u8 = undefined;
    const text = try dir.readFile("notes.txt", &buf);
    var lines = std.mem.tokenizeScalar(u8, text, '\\n');
    while (lines.next()) |line| {
        try out.print("> {s}\\n", .{line});
    }
    try dir.deleteFile("notes.txt");
}`,
      out: `> first line
> second line`,
    },
    'pl-functions': {
      note: 'No default values. A type can be an argument too: `comptime T: type` works for any number.',
      code: `const std = @import("std");

fn area(width: i32, height: i32) i32 {
    return width * height;
}

fn largest(comptime T: type, a: T, b: T) T {
    return if (a > b) a else b;
}

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    try out.print("{d}\\n", .{area(3, 4)});
    try out.print("{d}\\n", .{largest(i32, 2, 9)});
    try out.print("{d}\\n", .{largest(f64, 2.5, 1.5)});
}`,
      out: `12
9
2.5`,
    },
    'pl-scope': {
      note: `A name can't be used again inside, even for the file's own names. A block can give a value.`,
      code: `const std = @import("std");

var total: i32 = 10;

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    total += 1;
    try out.print("{d}\\n", .{total});
    {
        const inner: i32 = 5;
        total += inner;
    }
    try out.print("{d}\\n", .{total});

    const square = blk: {
        const side = 4;
        break :blk side * side;
    };
    try out.print("{d}\\n", .{square});
}`,
      out: `11
16
16`,
    },
    'pl-passing': {
      note: `An argument can't be changed inside. To change the caller's variable, pass its address with \`&\`.`,
      code: `const std = @import("std");

fn change(n: *i32) void {
    n.* = 99;
}

fn changeItem(list: []i32) void {
    list[0] = 99;
}

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    var a: i32 = 1;
    change(&a);
    try out.print("{d}\\n", .{a});

    var list = [_]i32{ 1, 2, 3 };
    const copy = list;
    changeItem(&list);
    try out.print("{any}\\n", .{list});
    try out.print("{any}\\n", .{copy});
}`,
      out: `99
{ 99, 2, 3 }
{ 1, 2, 3 }`,
    },
    'pl-recursion': {
      note: '`comptime` runs the same function while compiling, so the answer is already in the program.',
      code: `const std = @import("std");

fn factorial(n: u64) u64 {
    return if (n <= 1) 1 else n * factorial(n - 1);
}

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    try out.print("{d}\\n", .{factorial(5)});
    try out.print("{d}\\n", .{factorial(20)});

    const answer = comptime factorial(10);
    try out.print("{d}\\n", .{answer});
}`,
      out: `120
2432902008176640000
3628800`,
    },
    'pl-closures': {
      note: `Functions can be passed on, but they don't keep outside variables. A struct with a method does that.`,
      code: `const std = @import("std");

const Counter = struct {
    count: u32 = 0,

    fn next(self: *Counter) u32 {
        self.count += 1;
        return self.count;
    }
};

fn twice(n: u32) u32 {
    return n * 2;
}

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    var tick = Counter{};
    try out.print("{d} {d}\\n", .{ tick.next(), tick.next() });
    const f = &twice;
    try out.print("{d}\\n", .{f(5)});
}`,
      out: `1 2
10`,
    },
    'pl-memory': {
      note: 'No garbage collector: you ask for memory and free it. `defer` writes the free next to the ask.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const memory = std.heap.page_allocator;

    const a = try memory.alloc(i32, 3);
    defer memory.free(a);
    @memcpy(a, &[_]i32{ 1, 2, 3 });

    const b = a;
    const c = try memory.dupe(i32, a);
    defer memory.free(c);
    b[0] = 99;
    try out.print("{any} {any}\\n", .{ a, c });
    try out.print("{}\\n", .{a.ptr == b.ptr});
    try out.print("{}\\n", .{std.mem.eql(i32, a, c)});
}`,
      out: `{ 99, 2, 3 } { 1, 2, 3 }
true
false`,
    },
    'pl-structs': {
      note: 'A struct is copied when you assign it. `.beginner` is enough: the type is already known.',
      code: `const std = @import("std");

const Level = enum { beginner, expert };

const Student = struct {
    name: []const u8,
    level: Level = .beginner,
};

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const asha = Student{ .name = "Asha" };
    var later = asha;
    later.level = .expert;
    for ([_]Student{ asha, later }) |s| {
        const level = @tagName(s.level);
        try out.print("{s}: {s}\\n", .{ s.name, level });
    }
    try out.print("{}\\n", .{asha.level == later.level});
}`,
      out: `Asha: beginner
Asha: expert
false`,
    },
    'pl-modules': {
      note: 'A file is a struct: `@import` gives it a name. Only what is marked `pub` can be seen outside.',
      code: `const std = @import("std");
const greeting = @import("greeting.zig");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    try out.print("{s}\\n", .{greeting.word});
    try greeting.hello(out, "Asha");
}`,
      files: [{ name: 'greeting.zig', code: `pub const word = "Hello";
const end = "!";

pub fn hello(out: anytype, name: []const u8) !void {
    try out.print("{s}, {s}{s}\\n", .{ word, name, end });
}` }],
      out: `Hello
Hello, Asha!`,
    },
    'pl-testing': {
      note: 'Tests stand beside the code, in `test` blocks. `zig test main.zig` runs them.',
      code: `const std = @import("std");
const expect = std.testing.expect;

fn isLeap(year: u32) bool {
    return year % 4 == 0 and year % 100 != 0 or
        year % 400 == 0;
}

test "every fourth year" {
    try expect(isLeap(2028));
    try expect(!isLeap(2027));
}

test "centuries" {
    try expect(!isLeap(1900));
    try expect(isLeap(2000));
}`,
      out: `1/2 main.test.every fourth year...OK
2/2 main.test.centuries...OK
All 2 tests passed.`,
    },
    'pl-projects': {
      note: 'An expense list. The map keeps its order, so `sort` can put the largest first.',
      code: `const std = @import("std");

const heap = std.heap.page_allocator;
const Totals = std.StringArrayHashMap(u32);
const Largest = struct {
    values: []u32,
    pub fn lessThan(self: Largest, a: usize, b: usize) bool {
        return self.values[a] > self.values[b];
    }
};

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    var arena = std.heap.ArenaAllocator.init(heap);
    defer arena.deinit();
    const memory = arena.allocator();
    const in = std.io.getStdIn();
    const text = try in.readToEndAlloc(memory, 10_000);
    var totals = Totals.init(memory);
    var sum: u32 = 0;
    var lines = std.mem.tokenizeScalar(u8, text, '\\n');
    while (lines.next()) |line| {
        var parts = std.mem.tokenizeScalar(u8, line, ' ');
        const item = parts.next() orelse continue;
        const price = parts.next() orelse continue;
        const amount = try std.fmt.parseInt(u32, price, 10);
        const old = totals.get(item) orelse 0;
        try totals.put(item, old + amount);
        sum += amount;
    }
    totals.sort(Largest{ .values = totals.values() });
    for (totals.keys(), totals.values()) |item, total| {
        try out.print("{s:<6} {d:>4}\\n", .{ item, total });
    }
    try out.print("Total: {d}\\n", .{sum});
}`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: a slice is a window, not a copy. Change `buf` and the name you kept has changed too.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    var buf: [20]u8 = undefined;

    const first = try std.fmt.bufPrint(&buf, "Asha", .{});
    try out.print("{s}\\n", .{first});
    _ = try std.fmt.bufPrint(&buf, "Ravi", .{});
    try out.print("{s}\\n", .{first});

    var own: [20]u8 = undefined;
    const kept = try std.fmt.bufPrint(&own, "{s}", .{first});
    _ = try std.fmt.bufPrint(&buf, "Meera", .{});
    try out.print("{s}\\n", .{kept});
}`,
      out: `Asha
Ravi
Ravi`,
    },
    'pl-first-program': {
      note: '`!void` says that `main` can fail, and `try` passes an error on. From Zig 0.15 on, printing is written differently.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    try out.print("Hello, {s}!\\n", .{"Nexora"});
}`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: `\`const\` can't be set again, \`var\` can. A \`var\` that never changes is refused by the compiler.`,
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const name = "Asha";
    var age: u8 = 19;
    age += 1;
    try out.print("{s} is {d}\\n", .{ name, age });

    const city: []const u8 = "Pune";
    try out.print("{s} {}\\n", .{ city, @TypeOf(age) });
}`,
      out: `Asha is 20
Pune u8`,
    },
    'pl-numbers': {
      note: `A sum that doesn't fit stops the program while you test. \`+%\` is the plus that wraps around.`,
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const n: i32 = 7;
    try out.print("{d}\\n", .{@divTrunc(n, 2)});
    try out.print("{d}\\n", .{@as(f64, 7) / 2});
    try out.print("{d}\\n", .{@rem(-n, 3)});
    try out.print("{d}\\n", .{std.math.pow(i32, 2, 10)});

    const big: i32 = std.math.maxInt(i32);
    try out.print("{d}\\n", .{big +% 1});
    const a: f64 = 0.1;
    try out.print("{d}\\n", .{a + 0.2});
}`,
      out: `3
3.5
-1
1024
-2147483648
0.30000000000000004`,
    },
    'pl-bits': {
      note: 'The signs of C. `{b}` prints binary, and types can have any width: `u3` holds 3 bits.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const a: u3 = 0b110;
    const b: u3 = 0b011;
    try out.print("{b}\\n", .{a & b});
    try out.print("{b}\\n", .{a | b});
    try out.print("{b}\\n", .{a ^ b});
    try out.print("{d}\\n", .{1 << 4});
}`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: 'There is no text type: text is an array of bytes, UTF-8 by habit. `.len` counts the bytes.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const word = "नदी";
    try out.print("{d}\\n", .{word.len});
    const chars = try std.unicode.utf8CountCodepoints(word);
    try out.print("{d}\\n", .{chars});

    try out.print("{d}\\n", .{'A'});
    try out.print("{c}\\n", .{98});
    try out.print("{c}\\n", .{"Zig"[0]});
}`,
      out: `9
3
65
b
Z`,
    },
    'pl-input-output': {
      note: 'You give the memory a line is read into. `parseInt` can fail, so it needs `try`.',
      code: `const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    const in = std.io.getStdIn().reader();
    var a: [100]u8 = undefined;
    var b: [100]u8 = undefined;
    const name = try in.readUntilDelimiter(&a, '\\n');
    const line = try in.readUntilDelimiter(&b, '\\n');

    var sum: i32 = 0;
    var words = std.mem.tokenizeScalar(u8, line, ' ');
    while (words.next()) |word| {
        sum += try std.fmt.parseInt(i32, word, 10);
    }
    try out.print("Hello, {s}!\\nSum: {d}\\n", .{ name, sum });
    try out.print("{d:.2}\\n", .{@as(f64, 3) / 2});
}`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default zig
