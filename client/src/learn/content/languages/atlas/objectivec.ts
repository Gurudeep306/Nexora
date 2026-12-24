import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const objectivec: AtlasLanguage = {
  ready: true,
  version: 'Apple Clang 17',
  line: `C with objects that send each other messages. Apple's language before Swift.`,
  about: {
    why: 'In the early 1980s Brad Cox and Tom Love wanted programmers to get far more done. They added objects in the style of Smalltalk to C.',
    use: `Older iPhone and Mac apps, and parts of Apple's own libraries.`,
    not: `A new app. Swift has been Apple's language for those since 2014. These programs also need a Mac.`,
  },
  docs: [
    { label: 'Programming with Objective-C', href: 'https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/ProgrammingWithObjectiveC/' },
    { label: 'Google Objective-C style guide', href: 'https://google.github.io/styleguide/objcguide.html' },
    { label: 'Where Objective-C came from', href: 'https://hopl4.sigplan.org/details/hopl-4-papers/18/The-Origins-of-Objective-C-at-PPI-Stepstone-and-its-Evolution-at-NeXT' },
  ],
  stops: {
    'pl-arrays': {
      note: '`NSArray` never changes, `NSMutableArray` grows. Both hold objects only, so numbers get an `@`.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    NSMutableArray *nums = [NSMutableArray array];
    [nums addObjectsFromArray:@[ @3, @1, @4 ]];
    [nums addObject:@5];

    printf("%d\\n", [nums[0] intValue]);
    printf("%d\\n", [nums.lastObject intValue]);
    printf("%lu\\n", (unsigned long)nums.count);

    [nums removeLastObject];
    NSString *line = [nums componentsJoinedByString:@", "];
    printf("%s\\n", line.UTF8String);
  }
  return 0;
}`,
      out: `3
5
4
3, 1, 4`,
    },
    'pl-grids': {
      note: 'For numbers, a C grid is simplest: one block of memory. `NSArray` rows are for objects.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    int grid[2][3] = {{0}};
    grid[0][1] = 5;
    for (int r = 0; r < 2; r++) {
      for (int c = 0; c < 3; c++) printf("%d ", grid[r][c]);
      printf("\\n");
    }

    NSArray *rows = @[ @[ @"a", @"b" ], @[ @"c", @"d" ] ];
    printf("%s\\n", [rows[1][0] UTF8String]);
  }
  return 0;
}`,
      out: `0 5 0 
0 0 0 
c`,
    },
    'pl-strings': {
      note: 'Long names say what they do. Every one gives a new string; `NSMutableString` can change.',
      code: `#import <Foundation/Foundation.h>

static void show(id text) {
  printf("%s\\n", [text description].UTF8String);
}

int main(void) {
  @autoreleasepool {
    NSString *s = @"red,green,blue";
    show([s componentsSeparatedByString:@","][1]);
    show([s substringWithRange:NSMakeRange(4, 5)]);
    show(s.uppercaseString);
    show([s stringByReplacingOccurrencesOfString:@"red"
                                      withString:@"pink"]);
    show([s hasSuffix:@"blue"] ? @"yes" : @"no");
  }
  return 0;
}`,
      out: `green
green
RED,GREEN,BLUE
pink,green,blue
yes`,
    },
    'pl-maps-sets': {
      note: 'A map is an `NSDictionary`. A missing key gives `nil`, and a message to `nil` answers 0.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    NSMutableDictionary *counts = [@{} mutableCopy];
    for (NSString *w in @[ @"tea", @"milk", @"tea" ]) {
      counts[w] = @([counts[w] intValue] + 1);
    }
    printf("%d\\n", [counts[@"tea"] intValue]);
    printf("%s\\n", counts[@"sugar"] ? "there" : "nil");

    NSSet *seen = [NSSet setWithArray:@[ @1, @2, @2, @3 ]];
    printf("%lu\\n", (unsigned long)seen.count);
  }
  return 0;
}`,
      out: `2
nil
3`,
    },
    'pl-iteration': {
      note: 'No `map` in the library, and a filter needs an `NSPredicate`. A loop is usual, or a block.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    int sum = 0;
    for (NSNumber *n in @[ @1, @2, @3, @4 ]) {
      if (n.intValue % 2 == 0) sum += n.intValue * n.intValue;
    }
    printf("%d\\n", sum);

    [@[ @"a", @"b" ] enumerateObjectsUsingBlock:^(
        NSString *w, NSUInteger i, BOOL *stop) {
      printf("%lu %s\\n", (unsigned long)i, w.UTF8String);
    }];
  }
  return 0;
}`,
      out: `20
0 a
1 b`,
    },
    'pl-conditions': {
      note: '`BOOL` is `YES` or `NO`. `==` on objects asks if it is the same one; use `isEqual`.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    int age = 16;
    BOOL teen = age >= 13 && age <= 19;
    printf("%s\\n", teen ? "YES" : "NO");

    NSString *a = @"tea";
    NSMutableString *b = [a mutableCopy];
    printf("%d\\n", a == b);
    printf("%d\\n", [a isEqualToString:b]);

    NSString *name = nil;
    printf("%s\\n", (name ?: @"nobody").UTF8String);
  }
  return 0;
}`,
      out: `YES
0
1
nobody`,
    },
    'pl-if': {
      note: `C's \`if\` and \`switch\`: whole numbers only, and \`break\` after each case. For text, use \`if\`.`,
      code: `#import <Foundation/Foundation.h>

int main(void) {
  int marks = 72;
  if (marks >= 90) {
    printf("A\\n");
  } else if (marks >= 60) {
    printf("B\\n");
  } else {
    printf("C\\n");
  }

  switch (6) {
    case 6:
    case 7: printf("weekend\\n"); break;
    default: printf("weekday\\n");
  }
  return 0;
}`,
      out: `B
weekend`,
    },
    'pl-loops': {
      note: `C's loops, and \`for … in\` for the items of a list.`,
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    for (int i = 1; i <= 3; i++) printf("%d\\n", i);

    for (NSNumber *n in @[ @5, @4, @3, @2 ]) {
      if (n.intValue == 4) continue;
      if (n.intValue == 2) break;
      printf("n = %d\\n", n.intValue);
    }

    int n = 20;
    while (n > 3) n /= 2;
    printf("%d\\n", n);
  }
  return 0;
}`,
      out: `1
2
3
n = 5
n = 3
2`,
    },
    'pl-patterns': {
      note: 'Two C loops, one inside the other.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  for (int row = 1; row <= 4; row++) {
    for (int col = 1; col <= row; col++) printf("*");
    printf("\\n");
  }

  for (int row = 1; row <= 3; row++) {
    for (int col = 1; col <= row; col++) printf("%d ", col);
    printf("\\n");
  }
  return 0;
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
      note: '`file:line:column`, then what is wrong: this type has no such method. Found before it runs.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    NSString *name = @"Asha";
    printf("%s\\n", [name upperCase].UTF8String);
  }
  return 0;
}`,
      err: `main.m:6:26: error: no visible @interface for 'NSString' declares the selector 'upperCase'
    6 |     printf("%s\\n", [name upperCase].UTF8String);
      |                     ~~~~ ^~~~~~~~~
1 error generated.`,
    },
    'pl-errors': {
      note: 'A method that can fail gives `NO` or `nil` and fills in an `NSError`. Exceptions are for bugs.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    NSError *error = nil;
    NSString *text = [NSString
        stringWithContentsOfFile:@"nothing.txt"
                        encoding:NSUTF8StringEncoding
                           error:&error];
    if (!text) printf("error %ld\\n", (long)error.code);

    @try {
      [@[ @1 ] objectAtIndex:9];
    } @catch (NSException *e) {
      printf("caught %s\\n", e.name.UTF8String);
    } @finally {
      printf("checked\\n");
    }
  }
  return 0;
}`,
      out: `error 260
caught NSRangeException
checked`,
    },
    'pl-files': {
      note: '`atomically` writes a new file first, so none is left half done. Look at the result: `NO` or `nil` means it failed.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    NSString *path = @"notes.txt";
    NSError *error = nil;
    BOOL saved = [@"first line\\nsecond line"
        writeToFile:path atomically:YES
           encoding:NSUTF8StringEncoding error:&error];
    NSString *text = saved ? [NSString
        stringWithContentsOfFile:path
        encoding:NSUTF8StringEncoding error:&error] : nil;
    if (!text) {
      printf("%s\\n", error.localizedDescription.UTF8String);
      return 1;
    }
    printf("%s\\n", text.uppercaseString.UTF8String);
    NSFileManager *files = [NSFileManager defaultManager];
    printf("%d\\n", [files removeItemAtPath:path error:&error]);
  }
  return 0;
}`,
      out: `FIRST LINE
SECOND LINE
1`,
    },
    'pl-functions': {
      note: 'C functions, and methods whose name is spread between the arguments: `areaWithWidth:height:`.',
      code: `#import <Foundation/Foundation.h>

static int area(int width, int height) {
  return width * height;
}

@interface Shape : NSObject
+ (int)areaWithWidth:(int)width height:(int)height;
@end

@implementation Shape
+ (int)areaWithWidth:(int)width height:(int)height {
  return area(width, height);
}
@end

int main(void) {
  printf("%d\\n", area(3, 4));
  printf("%d\\n", [Shape areaWithWidth:2 height:5]);
  return 0;
}`,
      out: `12
10`,
    },
    'pl-scope': {
      note: 'As in C: a name lives in its block. `static` keeps a value between calls.',
      code: `#import <Foundation/Foundation.h>

static int total = 10;

static int visits(void) {
  static int count = 0;
  return ++count;
}

int main(void) {
  {
    int total = 99;
    printf("%d\\n", total);
  }
  printf("%d\\n", total);

  visits();
  printf("%d\\n", visits());
  return 0;
}`,
      out: `99
10
2`,
    },
    'pl-passing': {
      note: 'Numbers are copied. An object is passed by its pointer, so the function changes the same one.',
      code: `#import <Foundation/Foundation.h>

static void addItem(NSMutableArray *list, int count) {
  [list addObject:@4];
  count += 1;
  printf("inside: %d\\n", count);
}

int main(void) {
  @autoreleasepool {
    NSMutableArray *list = [@[ @1, @2, @3 ] mutableCopy];
    int count = 3;
    addItem(list, count);
    printf("%lu %d\\n", (unsigned long)list.count, count);
  }
  return 0;
}`,
      out: `inside: 4
4 3`,
    },
    'pl-recursion': {
      note: `C's function calls. \`long long\` holds up to 20!, a \`double\` goes on but isn't exact.`,
      code: `#import <Foundation/Foundation.h>

static long long factorial(int n) {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

static double large(int n) {
  return n <= 1 ? 1 : n * large(n - 1);
}

int main(void) {
  printf("%lld\\n", factorial(5));
  printf("%lld\\n", factorial(20));
  printf("%g\\n", large(25));
  return 0;
}`,
      out: `120
2432902008176640000
1.55112e+25`,
    },
    'pl-closures': {
      note: 'A block starts with `^`. It copies the variables around it; `__block` lets it change one.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    __block int count = 0;
    void (^tick)(void) = ^{ count += 1; };
    tick();
    tick();
    printf("%d\\n", count);

    int factor = 3;
    int (^times)(int) = ^(int n) { return n * factor; };
    factor = 100;
    printf("%d\\n", times(5));
  }
  return 0;
}`,
      out: `2
15`,
    },
    'pl-memory': {
      note: 'Each object counts its owners and goes when none is left. The compiler does the counting (ARC).',
      code: `#import <Foundation/Foundation.h>

@interface Box : NSObject
@end
@implementation Box
- (void)dealloc {
  printf("box is gone\\n");
}
@end

int main(void) {
  Box *a = [[Box alloc] init];
  Box *b = a;
  printf("same box: %d\\n", a == b);
  a = nil;
  printf("one owner left\\n");
  b = nil;
  printf("done\\n");
  return 0;
}`,
      out: `same box: 1
one owner left
box is gone
done`,
    },
    'pl-structs': {
      note: 'A C `struct` is for plain values, copied by `=`. A record of objects is a class with a `@property` for each field.',
      code: `#import <Foundation/Foundation.h>

typedef NS_ENUM(NSInteger, Level) { LevelNew, LevelExpert };
typedef struct { int x, y; } Point2D;

@interface Student : NSObject
@property(nonatomic, copy) NSString *name;
@property(nonatomic) Level level;
@end
@implementation Student
@end

int main(void) {
  Point2D p = {.x = 1, .y = 2}, q = p;
  q.x = 9;
  printf("%d %d\\n", p.x, q.x);
  Student *asha = [[Student alloc] init];
  asha.name = @"Asha";
  asha.level = LevelExpert;
  printf("%s %ld\\n", asha.name.UTF8String, (long)asha.level);
  return 0;
}`,
      out: `1 9
Asha 1`,
    },
    'pl-modules': {
      note: 'The header `.h` says what there is, the `.m` file does it. Prefixes like `NS` keep names apart.',
      code: `#import "Greeting.h"

int main(void) {
  @autoreleasepool {
    NSString *text = [Greeting helloTo:@"Asha"];
    printf("%s\\n", text.UTF8String);
  }
  return 0;
}`,
      files: [{ name: 'Greeting.h', code: `#import <Foundation/Foundation.h>

@interface Greeting : NSObject
+ (NSString *)helloTo:(NSString *)name;
@end` }, { name: 'Greeting.m', code: `#import "Greeting.h"

@implementation Greeting
+ (NSString *)helloTo:(NSString *)name {
  return [NSString stringWithFormat:@"Hello, %@!", name];
}
@end` }],
      out: 'Hello, Asha!',
    },
    'pl-testing': {
      note: 'XCTest comes with Xcode. `NSAssert` can be switched off for finished apps, so compare and stop yourself.',
      code: `#import <Foundation/Foundation.h>

static BOOL isLeap(int year) {
  return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

int main(void) {
  @autoreleasepool {
    NSDictionary *cases =
        @{@2028 : @YES, @1900 : @NO, @2000 : @YES};
    for (NSNumber *year in cases) {
      BOOL expected = [cases[year] boolValue];
      if (isLeap(year.intValue) != expected) {
        printf("wrong for %d\\n", year.intValue);
        return 1;
      }
    }
    printf("%lu tests passed\\n", (unsigned long)cases.count);
  }
  return 0;
}`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: C reads the lines, a dictionary adds up, and it sorts its own keys.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    NSMutableDictionary *totals = [@{} mutableCopy];
    char item[20];
    int price, sum = 0;
    while (scanf("%19s %d", item, &price) == 2) {
      NSString *key = [NSString stringWithUTF8String:item];
      totals[key] = @([totals[key] intValue] + price);
      sum += price;
    }

    NSArray *keys = [totals
        keysSortedByValueUsingSelector:@selector(compare:)];
    for (NSString *key in keys.reverseObjectEnumerator) {
      printf("%-6s %4d\\n", key.UTF8String,
             [totals[key] intValue]);
    }
    printf("Total: %d\\n", sum);
  }
  return 0;
}`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: a message to `nil` is no error. It does nothing and answers 0.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    NSArray *list = nil;
    printf("%lu\\n", (unsigned long)list.count);
    printf("%d\\n", [list[0] intValue]);

    list = @[ @7 ];
    printf("%lu\\n", (unsigned long)list.count);
  }
  return 0;
}`,
      out: `0
0
1`,
    },
    'pl-first-program': {
      note: 'All of C works, so does `printf`. Apps use `NSLog`, which adds the time. `#import` never loads a file twice.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  printf("Hello, Nexora!\\n");
  return 0;
}`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: `Plain values are C's. Objects are held by a pointer, \`*\`, and their text starts with \`@"\`.`,
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    int age = 19;
    NSString *name = @"Asha";
    age += 1;
    NSString *line =
        [NSString stringWithFormat:@"%@ is %d", name, age];
    printf("%s\\n", line.UTF8String);
  }
  return 0;
}`,
      out: 'Asha is 20',
    },
    'pl-numbers': {
      note: `C's numbers. To put one into a list or a map, wrap it: \`@7\` is an \`NSNumber\`.`,
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    printf("%d %.1f\\n", 7 / 2, 7 / 2.0);
    printf("%d\\n", -7 % 3);

    NSNumber *boxed = @7;
    printf("%d\\n", boxed.intValue + 1);
    printf("%s\\n", [boxed isEqual:@7.0] ? "equal" : "not");
  }
  return 0;
}`,
      out: `3 3.5
-1
8
equal`,
    },
    'pl-bits': {
      note: `Exactly as in C. Apple's options are masks like these, joined with \`|\`.`,
      code: `#import <Foundation/Foundation.h>

int main(void) {
  unsigned a = 6, b = 3;
  printf("%u %u %u\\n", a & b, a | b, a ^ b);
  printf("%d\\n", 1 << 4);

  NSStringCompareOptions options =
      NSCaseInsensitiveSearch | NSBackwardsSearch;
  printf("%s\\n", options & NSBackwardsSearch ? "on" : "off");
  return 0;
}`,
      out: `2 7 5
16
on`,
    },
    'pl-text': {
      note: 'An `NSString` counts UTF-16 pieces with `length`. `UTF8String` turns it into C text.',
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    NSString *word = @"नदी";
    printf("%lu\\n", (unsigned long)word.length);
    printf("%zu\\n", strlen(word.UTF8String));
    printf("%d\\n", [@"A" characterAtIndex:0]);
    printf("%c\\n", 98);
  }
  return 0;
}`,
      out: `3
9
65
b`,
    },
    'pl-input-output': {
      note: `Reading is C's. Apps rarely do it: they get their input from the screen.`,
      code: `#import <Foundation/Foundation.h>

int main(void) {
  @autoreleasepool {
    char text[50];
    int a, b;
    if (scanf("%49s %d %d", text, &a, &b) != 3) return 1;

    NSString *name = [NSString stringWithUTF8String:text];
    printf("Hello, %s!\\n", name.UTF8String);
    printf("Sum: %d\\n%.2f\\n", a + b, a / 2.0);
  }
  return 0;
}`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default objectivec
