import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Numbers and arithmetic — pages 3 to 5: floating point, operators and
 * precedence, and converting between number types.
 */

export const floats: Page = {
  id: 'floats',
  title: 'Numbers with a fraction',
  summary: 'How floating-point numbers are stored, why 0.1 + 0.2 is not 0.3, and how to compare and print them safely.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `Numbers with a fraction are stored as **floating point**: like scientific notation (6.022 × 10²³), but in binary. A \`double\` (Python's \`float\`, JavaScript's \`number\`, Go's \`float64\`, Rust's \`f64\`) has 64 bits: 1 for the sign, 11 for the exponent and 52 for the digits. That gives about **15 to 17 significant decimal digits**, and a range up to about 1.8 × 10³⁰⁸. All seven languages use this same format, defined by the IEEE 754 standard, so they all behave the same way here.

The catch: the digits are **binary** digits. In decimal, ⅓ = 0.3333… never ends, so any decimal you write down is slightly off. In binary the same happens to numbers that look harmless in decimal, such as 0.1. Run the animation with 0.1, then with 0.5.`,
    },
    { t: 'viz', algo: 'pl-num-binary-fraction', caption: '0.5 and 0.25 end; 0.1, 0.2 and 0.3 repeat for ever and must be rounded to 52 binary digits.' },
    {
      t: 'lab',
      title: '0.1 + 0.2',
      code: {
        c: prog`
#include <stdio.h>
#include <math.h>

int main(void) {
    double sum = 0.1 + 0.2;
    printf("%.17g\n", sum);                    // 17 significant digits: the whole truth
    printf("equal to 0.3? %d\n", sum == 0.3);  // 1 means true, 0 means false
    printf("close to 0.3? %d\n", fabs(sum - 0.3) < 1e-9);
    printf("rounded: %.2f\n", sum);            // what people want to read
    return 0;
}
`,
        cpp: prog`
#include <cmath>
#include <iomanip>
#include <iostream>

int main() {
    double sum = 0.1 + 0.2;
    std::cout << std::setprecision(17) << sum << "\n";
    std::cout << std::boolalpha;
    std::cout << "equal to 0.3? " << (sum == 0.3) << "\n";
    std::cout << "close to 0.3? " << (std::fabs(sum - 0.3) < 1e-9) << "\n";
    std::cout << std::fixed << std::setprecision(2) << "rounded: " << sum << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        double sum = 0.1 + 0.2;
        System.out.println(sum);   // Java prints the shortest text that reads back as this double
        System.out.println("equal to 0.3? " + (sum == 0.3));
        System.out.println("close to 0.3? " + (Math.abs(sum - 0.3) < 1e-9));
        System.out.printf("rounded: %.2f%n", sum);
    }
}
`,
        python: prog`
import math

total = 0.1 + 0.2
print(total)
print("equal to 0.3?", total == 0.3)
print("close to 0.3?", math.isclose(total, 0.3))
print(f"rounded: {total:.2f}")   # :.2f means two digits after the point
`,
        js: prog`
const sum = 0.1 + 0.2;
console.log(sum);
console.log("equal to 0.3?", sum === 0.3);
console.log("close to 0.3?", Math.abs(sum - 0.3) < 1e-9);
console.log("rounded:", sum.toFixed(2));
`,
        go: prog`
package main

import (
	"fmt"
	"math"
)

func main() {
	a, b := 0.1, 0.2 // float64 variables
	sum := a + b
	fmt.Println(sum)
	fmt.Println("equal to 0.3?", sum == 0.3)
	fmt.Println("close to 0.3?", math.Abs(sum-0.3) < 1e-9)
	fmt.Printf("rounded: %.2f\n", sum)
}
`,
        rust: prog`
fn main() {
    let sum: f64 = 0.1 + 0.2;
    println!("{sum}");
    println!("equal to 0.3? {}", sum == 0.3);
    println!("close to 0.3? {}", (sum - 0.3).abs() < 1e-9);
    println!("rounded: {sum:.2}");
}
`,
      },
      out: {
        c: '0.30000000000000004\nequal to 0.3? 0\nclose to 0.3? 1\nrounded: 0.30\n',
        cpp: '0.30000000000000004\nequal to 0.3? false\nclose to 0.3? true\nrounded: 0.30\n',
        java: '0.30000000000000004\nequal to 0.3? false\nclose to 0.3? true\nrounded: 0.30\n',
        python: '0.30000000000000004\nequal to 0.3? False\nclose to 0.3? True\nrounded: 0.30\n',
        js: '0.30000000000000004\nequal to 0.3? false\nclose to 0.3? true\nrounded: 0.30\n',
        go: '0.30000000000000004\nequal to 0.3? false\nclose to 0.3? true\nrounded: 0.30\n',
        rust: '0.30000000000000004\nequal to 0.3? false\nclose to 0.3? true\nrounded: 0.30\n',
      },
      note: 'Every language gets the same double, because they all use IEEE 754. They differ only in how many digits they print by default.',
    },
    {
      t: 'md',
      md: `The rules that follow:

- **Never test floats with \`==\`** after arithmetic. Check that they are *close*: \`|a − b| < tolerance\`, with a tolerance that suits the size of your numbers.
- **Round only when printing**, not in the middle of a calculation.
- **Money is not a float.** ₹0.10 added ten times is not exactly ₹1.00. Count paise in an integer, or use a decimal type (\`BigDecimal\` in Java, \`decimal.Decimal\` in Python).
- **Special values exist.** Dividing a float by zero gives \`inf\` (infinity) or \`NaN\` ("not a number", from 0.0 / 0.0) in every language here, not an error. \`NaN\` is not even equal to itself.`,
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'callout',
          kind: 'insight',
          title: 'Go constants are exact',
          md: 'In Go, `fmt.Println(0.1 + 0.2)` prints `0.3`. The two literals are **untyped constants**, and the compiler does constant arithmetic exactly (with very high precision) before rounding the result once to a float64. Only arithmetic on float64 *variables*, as in the lab, shows the binary rounding.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'round() rounds halves to even',
          md: '`round(2.5)` is `2` and `round(3.5)` is `4`. Python 3 rounds an exact half to the nearest **even** number ("banker\'s rounding"), which avoids a bias when many values are rounded. And `round(2.675, 2)` gives `2.67`, because 2.675 is stored as 2.67499999….',
        },
      ],
    },
    {
      t: 'compare',
      title: 'Floating-point types',
      rows: [
        { aspect: '64-bit (double)', cells: { c: '`double`', cpp: '`double`', java: '`double`', python: '`float`', js: '`number` (the only kind)', go: '`float64`', rust: '`f64`' } },
        { aspect: '32-bit (single)', cells: { c: '`float`', cpp: '`float`', java: '`float` (`1.5f`)', python: 'none (NumPy has `float32`)', js: 'none (`Math.fround` rounds to it)', go: '`float32`', rust: '`f32`' } },
        { aspect: 'Compare safely', cells: { c: '`fabs(a - b) < eps`', cpp: '`std::fabs(a - b) < eps`', java: '`Math.abs(a - b) < eps`', python: '`math.isclose(a, b)`', js: '`Math.abs(a - b) < eps`', go: '`math.Abs(a-b) < eps`', rust: '`(a - b).abs() < eps`' } },
        { aspect: 'Print 2 decimals', cells: { c: '`printf("%.2f", x)`', cpp: '`std::fixed << std::setprecision(2)`', java: '`System.out.printf("%.2f", x)`', python: '`f"{x:.2f}"`', js: '`x.toFixed(2)`', go: '`fmt.Printf("%.2f", x)`', rust: '`println!("{x:.2}")`' } },
      ],
    },
    { t: 'check', ids: ['pn-float-equal', 'pn-float-binary', 'pn-float-money', 'pn-float-nan'] },
  ],
}

export const operators: Page = {
  id: 'operators',
  title: 'Operators and precedence',
  summary: 'Which operator happens first, the shortcuts for updating a variable, and how each language writes powers.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `\`2 + 3 * 4\` is 14, not 20, in every language here, for the same reason as in school: multiplication and division **bind tighter** than addition and subtraction. This ranking is called **precedence**. When two operators have the same precedence, **associativity** decides: \`10 - 4 - 3\` is \`(10 - 4) - 3\` = 3, because \`-\` groups from the left.

The safe rule: **when in doubt, add brackets.** They cost nothing and make the intention plain to the next reader.

| Order | Operators | Groups |
|---|---|---|
| first | \`( )\` brackets | |
| | unary \`-x\`, \`!x\` / \`not x\` | |
| | \`**\` power (Python, JavaScript only) | from the right |
| | \`*\` \`/\` \`%\` (and Python's \`//\`) | from the left |
| | \`+\` \`-\` | from the left |
| | comparisons \`<\` \`<=\` \`==\` … | |
| last | \`=\` \`+=\` … assignment | from the right |`,
    },
    {
      t: 'lab',
      title: 'Precedence, powers and shortcuts',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    printf("%d %d %d\n", 2 + 3 * 4, (2 + 3) * 4, 10 - 4 - 3);
    int x = 5;
    x += 3;    // x = x + 3
    x *= 2;    // x = x * 2
    x++;       // add 1
    printf("x = %d\n", x);
    long long power = 1;
    for (int i = 0; i < 10; i++) power *= 2;   // C has no power operator for integers
    printf("2 to the 10 = %lld\n", power);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::cout << 2 + 3 * 4 << " " << (2 + 3) * 4 << " " << 10 - 4 - 3 << "\n";
    int x = 5;
    x += 3;    // x = x + 3
    x *= 2;    // x = x * 2
    x++;       // add 1
    std::cout << "x = " << x << "\n";
    long long power = 1LL << 10;   // shifting 1 left by 10 places doubles it 10 times
    std::cout << "2 to the 10 = " << power << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println((2 + 3 * 4) + " " + ((2 + 3) * 4) + " " + (10 - 4 - 3));
        int x = 5;
        x += 3;    // x = x + 3
        x *= 2;    // x = x * 2
        x++;       // add 1
        System.out.println("x = " + x);
        long power = (long) Math.pow(2, 10);   // Math.pow works on doubles
        System.out.println("2 to the 10 = " + power);
    }
}
`,
        python: prog`
print(2 + 3 * 4, (2 + 3) * 4, 10 - 4 - 3)
x = 5
x += 3      # x = x + 3
x *= 2      # x = x * 2
x += 1      # Python has no ++
print("x =", x)
print("2 to the 10 =", 2 ** 10)
print("2 ** 3 ** 2 =", 2 ** 3 ** 2)   # ** groups from the right: 2 ** 9
`,
        js: prog`
console.log(2 + 3 * 4, (2 + 3) * 4, 10 - 4 - 3);
let x = 5;
x += 3;    // x = x + 3
x *= 2;    // x = x * 2
x++;       // add 1
console.log("x =", x);
console.log("2 to the 10 =", 2 ** 10);
console.log("2 ** 3 ** 2 =", 2 ** 3 ** 2);   // ** groups from the right
`,
        go: prog`
package main

import "fmt"

func main() {
	fmt.Println(2+3*4, (2+3)*4, 10-4-3)
	x := 5
	x += 3 // x = x + 3
	x *= 2 // x = x * 2
	x++    // add 1 (a statement in Go, not an expression)
	fmt.Println("x =", x)
	power := 1 << 10 // shifting 1 left by 10 places doubles it 10 times
	fmt.Println("2 to the 10 =", power)
}
`,
        rust: prog`
fn main() {
    println!("{} {} {}", 2 + 3 * 4, (2 + 3) * 4, 10 - 4 - 3);
    let mut x = 5;
    x += 3; // x = x + 3
    x *= 2; // x = x * 2
    x += 1; // Rust has no ++
    println!("x = {x}");
    println!("2 to the 10 = {}", 2_i64.pow(10)); // integer power, exact
}
`,
      },
      out: {
        c: '14 20 3\nx = 17\n2 to the 10 = 1024\n',
        cpp: '14 20 3\nx = 17\n2 to the 10 = 1024\n',
        java: '14 20 3\nx = 17\n2 to the 10 = 1024\n',
        python: '14 20 3\nx = 17\n2 to the 10 = 1024\n2 ** 3 ** 2 = 512\n',
        js: '14 20 3\nx = 17\n2 to the 10 = 1024\n2 ** 3 ** 2 = 512\n',
        go: '14 20 3\nx = 17\n2 to the 10 = 1024\n',
        rust: '14 20 3\nx = 17\n2 to the 10 = 1024\n',
      },
    },
    {
      t: 'compare',
      title: 'Operators that differ',
      rows: [
        { aspect: 'Power', cells: { c: '`pow(a, b)` from `<math.h>` (a double)', cpp: '`std::pow` (a double)', java: '`Math.pow` (a double)', python: '`a ** b` (exact for ints)', js: '`a ** b`', go: '`math.Pow` (a float64)', rust: '`a.pow(b)` for ints, `a.powf(b)` for floats' } },
        { aspect: '`++` and `--`', cells: { c: 'yes, `x++` and `++x`', cpp: 'yes, `x++` and `++x`', java: 'yes, `x++` and `++x`', python: 'no: write `x += 1`', js: 'yes, `x++` and `++x`', go: '`x++` only, and only as a statement', rust: 'no: write `x += 1`' } },
        { aspect: 'Integer division', cells: { c: '`/` on ints', cpp: '`/` on ints', java: '`/` on ints', python: '`//`', js: '`Math.trunc(a / b)`', go: '`/` on ints', rust: '`/` on ints' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'pow gives a double',
      md: 'In C, C++, Java and Go, `pow` works on floating-point numbers. For large whole numbers the double cannot hold every digit, so converting the result back to an integer can be off by one (`pow(10, 18)` is fine, but `pow(3, 39)` is not exact). For integer powers, multiply in a loop, use a shift for powers of 2, or Rust\'s `pow`.',
    },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java', 'js'],
      blocks: [
        {
          t: 'md',
          md: `### x++ and ++x

Both add 1 to \`x\`. They differ in the *value of the expression*: \`x++\` gives the old value, \`++x\` the new one. So with \`x = 5\`, \`y = x++\` sets y to 5 (and x to 6), while \`y = ++x\` sets both to 6. On a line of its own, as in the lab, there is no difference. Never use \`x++\` twice in one expression (\`x++ + x++\`): in C and C++ that is undefined behaviour, and everywhere it is unreadable.`,
        },
      ],
    },
    { t: 'check', ids: ['pn-op-prec', 'pn-op-assoc', 'pn-op-incr', 'pn-op-power'] },
  ],
}

export const conversions: Page = {
  id: 'conversions',
  title: 'Converting between number types',
  summary: 'When a language converts for you, when it makes you ask, and how float-to-int conversion and rounding really behave.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Programs constantly move numbers between types: an average of whole marks is a fraction; a price typed by the user arrives as text; an array index must be a whole number. Converting is called **casting**. There are two questions to ask each time:

1. **Does the language convert by itself?** C, C++ and Java silently widen an \`int\` to a \`double\` in mixed arithmetic. Go and Rust never convert silently: you must write the conversion.
2. **What is lost?** Widening (int → double, int → long) is safe for ordinary values. **Narrowing** (double → int) drops the fraction, cutting **toward zero**: 3.9 becomes 3 and −3.9 becomes −3. It does not round.`,
    },
    {
      t: 'lab',
      title: 'An average, a truncation and a rounding',
      code: {
        c: prog`
#include <stdio.h>
#include <math.h>

int main(void) {
    int total = 17, count = 4;
    printf("int / int: %d\n", total / count);                  // 4: both ints
    printf("cast first: %.2f\n", (double) total / count);     // 4.25
    printf("(int) 3.9 = %d, (int) -3.9 = %d\n", (int) 3.9, (int) -3.9);
    printf("round(3.5) = %.0f, round(-3.5) = %.0f\n", round(3.5), round(-3.5));
    return 0;
}
`,
        cpp: prog`
#include <cmath>
#include <iostream>

int main() {
    int total = 17, count = 4;
    std::cout << "int / int: " << total / count << "\n";
    std::cout << "cast first: " << static_cast<double>(total) / count << "\n";
    std::cout << "(int) 3.9 = " << static_cast<int>(3.9) << ", (int) -3.9 = " << static_cast<int>(-3.9) << "\n";
    std::cout << "round(3.5) = " << std::round(3.5) << ", round(-3.5) = " << std::round(-3.5) << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int total = 17, count = 4;
        System.out.println("int / int: " + total / count);
        System.out.println("cast first: " + (double) total / count);
        System.out.println("(int) 3.9 = " + (int) 3.9 + ", (int) -3.9 = " + (int) -3.9);
        System.out.println("Math.round(3.5) = " + Math.round(3.5) + ", Math.round(-3.5) = " + Math.round(-3.5));
    }
}
`,
        python: prog`
total, count = 17, 4
print("int // int:", total // count)
print("true division:", total / count)       # / already gives a float
print("int(3.9) =", int(3.9), ", int(-3.9) =", int(-3.9))
print("round(3.5) =", round(3.5), ", round(-3.5) =", round(-3.5))   # halves go to even
`,
        js: prog`
const total = 17, count = 4;
console.log("Math.trunc:", Math.trunc(total / count));
console.log("division:", total / count);
console.log("Math.trunc(3.9) =", Math.trunc(3.9), ", Math.trunc(-3.9) =", Math.trunc(-3.9));
console.log("Math.round(3.5) =", Math.round(3.5), ", Math.round(-3.5) =", Math.round(-3.5));
`,
        go: prog`
package main

import (
	"fmt"
	"math"
)

func main() {
	total, count := 17, 4
	fmt.Println("int / int:", total/count)
	fmt.Println("convert first:", float64(total)/float64(count)) // both sides must be float64
	x, y := 3.9, -3.9
	fmt.Println("int(3.9) =", int(x), ", int(-3.9) =", int(y))
	fmt.Println("math.Round(3.5) =", math.Round(3.5), ", math.Round(-3.5) =", math.Round(-3.5))
}
`,
        rust: prog`
fn main() {
    let (total, count) = (17, 4);
    println!("int / int: {}", total / count);
    println!("convert first: {}", total as f64 / count as f64);
    println!("3.9 as i32 = {}, -3.9 as i32 = {}", 3.9_f64 as i32, -3.9_f64 as i32);
    println!("(3.5).round() = {}, (-3.5).round() = {}", 3.5_f64.round(), (-3.5_f64).round());
}
`,
      },
      out: {
        c: 'int / int: 4\ncast first: 4.25\n(int) 3.9 = 3, (int) -3.9 = -3\nround(3.5) = 4, round(-3.5) = -4\n',
        cpp: 'int / int: 4\ncast first: 4.25\n(int) 3.9 = 3, (int) -3.9 = -3\nround(3.5) = 4, round(-3.5) = -4\n',
        java: 'int / int: 4\ncast first: 4.25\n(int) 3.9 = 3, (int) -3.9 = -3\nMath.round(3.5) = 4, Math.round(-3.5) = -3\n',
        python: 'int // int: 4\ntrue division: 4.25\nint(3.9) = 3 , int(-3.9) = -3\nround(3.5) = 4 , round(-3.5) = -4\n',
        js: 'Math.trunc: 4\ndivision: 4.25\nMath.trunc(3.9) = 3 , Math.trunc(-3.9) = -3\nMath.round(3.5) = 4 , Math.round(-3.5) = -3\n',
        go: 'int / int: 4\nconvert first: 4.25\nint(3.9) = 3 , int(-3.9) = -3\nmath.Round(3.5) = 4 , math.Round(-3.5) = -4\n',
        rust: 'int / int: 4\nconvert first: 4.25\n3.9 as i32 = 3, -3.9 as i32 = -3\n(3.5).round() = 4, (-3.5).round() = -4\n',
      },
      note: 'Look at rounding −3.5: C, C++, Go and Rust round halves away from zero (−4); Java and JavaScript round halves up (−3); Python rounds halves to the even neighbour (−4 here, but round(2.5) is 2).',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Convert before you divide',
      md: '`(double) (total / count)` is still 4.0: the brackets make the integer division happen first, and only the result is converted. Convert one operand *before* dividing: `(double) total / count`.',
    },
    {
      t: 'md',
      md: `## Text to number and back

Input from the keyboard, a file or a web form arrives as **text**. "42" is two characters, not a number, until you convert it. Every language has a function that **parses** text into a number, and each one complains differently when the text is not a number:

| Language | Text → int | Bad text gives |
|---|---|---|
| C | \`strtol(s, &end, 10)\` | 0 and \`end\` pointing at the bad character (\`atoi\` cannot report errors) |
| C++ | \`std::stoi(s)\` | \`std::invalid_argument\` exception |
| Java | \`Integer.parseInt(s)\` | \`NumberFormatException\` |
| Python | \`int(s)\` | \`ValueError: invalid literal for int() with base 10\` |
| JavaScript | \`Number(s)\` or \`parseInt(s, 10)\` | \`NaN\` (no error) |
| Go | \`strconv.Atoi(s)\` | a second return value, \`err\`, that is not \`nil\` |
| Rust | \`s.parse::<i32>()\` | an \`Err\` value you must handle |

Number → text is the reverse: \`sprintf\`, \`std::to_string\`, \`String.valueOf\`, \`str\`, \`String(n)\`, \`strconv.Itoa\`, \`n.to_string()\`. *Reading input and printing output* uses these on real input.`,
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: '+ joins text before it adds numbers',
          md: '`"5" + 1` is `"51"`: if either side of `+` is a string, JavaScript joins them as text. `"5" - 1` is `4`, because `-` only means subtraction. Convert input with `Number(s)` before doing arithmetic on it.',
        },
      ],
    },
    {
      t: 'compare',
      title: 'Conversions',
      rows: [
        { aspect: 'int → double', cells: { c: 'automatic, or `(double) n`', cpp: 'automatic, or `static_cast<double>(n)`', java: 'automatic, or `(double) n`', python: 'automatic, or `float(n)`', js: 'one number type', go: '`float64(n)`, always written', rust: '`n as f64`, always written' } },
        { aspect: 'double → int', cells: { c: '`(int) x`: toward zero', cpp: '`static_cast<int>(x)`: toward zero', java: '`(int) x`: toward zero', python: '`int(x)`: toward zero', js: '`Math.trunc(x)`', go: '`int(x)`: toward zero', rust: '`x as i32`: toward zero, and clamped at the limits' } },
        { aspect: 'Round half', cells: { c: '`round`: away from zero', cpp: '`std::round`: away from zero', java: '`Math.round`: up (toward +∞)', python: '`round`: to even', js: '`Math.round`: up (toward +∞)', go: '`math.Round`: away from zero', rust: '`.round()`: away from zero' } },
      ],
    },
    { t: 'check', ids: ['pn-conv-cast', 'pn-conv-trunc', 'pn-conv-round', 'pn-conv-js'] },
  ],
}
