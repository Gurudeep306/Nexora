import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch, in C++. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-if-gate': prog`
if (marks >= 40) {   // @start,ask
  std::cout << "pass\n";   // @yes,!no
} else {   // @!yes
  std::cout << "fail\n";   // @no,!yes
}
std::cout << "done\n";   // @after
`,
    'pl-if-ladder': prog`
if (marks >= 90) {   // @start,t0
  std::cout << "A\n";   // @y0
} else if (marks >= 75) {   // @t1,!y0
  std::cout << "B\n";   // @y1,!y0
} else if (marks >= 60) {   // @t2,!y0,!y1
  std::cout << "C\n";   // @y2,!y0,!y1
} else if (marks >= 40) {   // @t3,!y0,!y1,!y2
  std::cout << "D\n";   // @y3,!y0,!y1,!y2
} else {   // @!y0,!y1,!y2,!y3
  std::cout << "F\n";   // @y4,!y0,!y1,!y2,!y3
}
`,
    'pl-if-nested': prog`
if (ticket == 1) {   // @start,q1
  if (age >= 18) {   // @q2,!buy
    std::cout << "come in\n";   // @in,!young,!buy
  } else {   // @!in,!buy
    std::cout << "too young\n";   // @young,!in,!buy
  }
} else {   // @!in,!young
  std::cout << "buy a ticket\n";   // @buy,!in,!young
}
`,
    'pl-if-jump': prog`
switch (place) {   // @start,jump
case 1:
  std::cout << "gold\n";   // @l0
  break;
case 2:
  std::cout << "silver\n";   // @l1
case 3:
  std::cout << "bronze\n";   // @l2
  break;
default:
  std::cout << "thanks\n";   // @l3
}   // @end
`,
    'pl-if-choose': prog`
int bigger = a > b ? a : b;       // @start,fill,answer,pick
`,
  },
  syntax: {
    if: [['if', 'what follows runs only on a yes'], ' ', ['(marks >= 40)', 'the question, always in ( )'], ' ', ['{ … }', 'the yes block'], ' ', ['else', 'otherwise, on a no'], ' ', ['{ … }', 'the no block']],
    chain: [['}', 'ends the block before'], ' ', ['else if', 'asked only when every answer above was no'], ' ', ['(marks >= 40)', 'the next question'], ' ', ['{', 'its block starts']],
    case: [['case 2:', 'jump here when the value is 2'], ' ', ['std::cout << "silver\\n";', 'what to do'], ' ', ['break;', 'leave the switch; without it the next case runs too']],
    choose: [['count == 1', 'the question'], ' ', ['?', 'is it true?'], ' ', ['"item"', 'the value on a yes'], ' ', [':', 'otherwise'], ' ', ['"items"', 'the value on a no']],
    both: ['if (', ['ticket == 1', 'the outer question'], ' ', ['&&', 'two ifs, one inside the other, in one'], ' ', ['age >= 18', 'the inner question'], ') {'],
  },
  bridge: {
    if: {
      code: prog`
if (marks >= 40) {
    std::cout << "pass\n";
} else {
    std::cout << "fail\n";
}`,
      rows: {
        question: { code: 'if (marks >= 40)', look: 'if (c)' },
        block: { code: '{ … }', look: '{}', means: 'optional', note: 'May be left out for one line. Better not to.' },
        what: { code: 'if (3)', look: 'if (3)', note: 'A number is accepted; anything but 0 is a yes.' },
      },
    },
    chain: {
      code: prog`
if (marks >= 75) {
    std::cout << "B\n";
} else if (marks >= 40) {
    std::cout << "D\n";
} else {
    std::cout << "F\n";
}`,
      rows: {
        next: { code: 'else if', look: 'else if' },
        last: { code: 'else', look: 'else' },
      },
    },
    switch: {
      code: prog`
switch (day) {
case 6:
case 7:
    std::cout << "weekend\n";
    break;
default:
    std::cout << "weekday\n";
}`,
      rows: {
        word: { code: 'switch (day)', look: 'switch (x)' },
        many: { code: 'case 6: case 7:', look: 'stacked' },
        end: { code: 'case 1: … break;', look: 'case 1: …', means: 'runs on', note: 'Without break it runs on into the next case.' },
        other: { code: 'default:', look: 'default:' },
      },
    },
    choose: {
      code: 'std::string word = count == 1 ? "item" : "items";',
      rows: {
        pick: { code: 'c ? a : b', look: '?:' },
      },
    },
    nested: {
      code: prog`
if (ticket == 1) {
    if (age >= 18) {
        std::cout << "come in\n";
    }
}`,
      rows: {
        flat: { code: 'ticket == 1 && age >= 18', look: '&&', note: 'The same as the two ifs, when neither has an else.' },
        belongs: { code: 'else', look: 'else', means: 'nearest', note: 'Without { } it belongs to the nearest if.' },
      },
    },
  },
  labs: {
    branch: {
      code: prog`
#include <iostream>

int main() {
    int marks = 35;
    if (marks >= 40) {
        std::cout << "pass\n";
    } else {
        std::cout << "fail\n";
        std::cout << "needs " << 40 - marks << " more\n";
    }
    std::cout << "done\n";
}
`,
      out: 'fail\nneeds 5 more\ndone\n',
    },
    order: {
      code: prog`
#include <iostream>

int main() {
    int marks = 82;
    if (marks >= 40) {
        std::cout << "D\n";
    } else if (marks >= 60) {
        std::cout << "C\n";
    } else if (marks >= 75) {
        std::cout << "B\n";
    } else {
        std::cout << "F\n";
    }
}
`,
      out: 'D\n',
    },
    days: {
      code: prog`
#include <iostream>

int main() {
    int day = 6;
    switch (day) {
    case 6:
    case 7:
        std::cout << "weekend\n";
        break;
    default:
        std::cout << "weekday\n";
    }
}
`,
      out: 'weekend\n',
      ask: { why: '6 and 7 share one block, and the break after it leaves the switch.' },
    },
    plural: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    int count = 0;
    std::string word = count == 1 ? "item" : "items";
    std::cout << count << " " << word << "\n";
}
`,
      out: '0 items\n',
    },
    nested: {
      code: prog`
#include <iostream>

int main() {
    int ticket = 1;
    int age = 12;
    if (ticket == 1) {
        if (age >= 18) {
            std::cout << "come in\n";
        } else {
            std::cout << "too young\n";
        }
    } else {
        std::cout << "buy a ticket\n";
    }
}
`,
      out: 'too young\n',
    },
  },
  breaks: {
    block: {
      kind: 'wrong',
      line: [5, 7],
      code: prog`
#include <iostream>

int main() {
    int marks = 72;
    if (marks < 40)
        std::cout << "fail\n";
        std::cout << "try again\n";
    std::cout << "done\n";
}
`,
      shows: 'try again\ndone\n',
      why: 'Only the first line after the if belongs to it. The next one always runs, whatever the spaces suggest.',
      fix: prog`
#include <iostream>

int main() {
    int marks = 72;
    if (marks < 40) {
        std::cout << "fail\n";
        std::cout << "try again\n";
    }
    std::cout << "done\n";
}
`,
      out: 'done\n',
    },
    separate: {
      kind: 'wrong',
      line: [8, 11],
      code: prog`
#include <iostream>

int main() {
    int marks = 82;
    if (marks >= 75) {
        std::cout << "B\n";
    }
    if (marks >= 60) {
        std::cout << "C\n";
    }
    if (marks >= 40) {
        std::cout << "D\n";
    }
}
`,
      shows: 'B\nC\nD\n',
      why: 'Three separate ifs are three separate questions, and 82 says yes to all of them. else if asks only after a no.',
      fix: prog`
#include <iostream>

int main() {
    int marks = 82;
    if (marks >= 75) {
        std::cout << "B\n";
    } else if (marks >= 60) {
        std::cout << "C\n";
    } else if (marks >= 40) {
        std::cout << "D\n";
    }
}
`,
      out: 'B\n',
    },
    stop: {
      kind: 'wrong',
      line: [10, 11],
      code: prog`
#include <iostream>

int main() {
    int place = 2;
    switch (place) {
    case 1:
        std::cout << "gold\n";
        break;
    case 2:
        std::cout << "silver\n";
    case 3:
        std::cout << "bronze\n";
        break;
    default:
        std::cout << "thank you\n";
    }
}
`,
      shows: 'silver\nbronze\n',
      why: 'A case runs on into the next one until a break stops it.',
      fix: prog`
#include <iostream>

int main() {
    int place = 2;
    switch (place) {
    case 1:
        std::cout << "gold\n";
        break;
    case 2:
        std::cout << "silver\n";
        break;
    case 3:
        std::cout << "bronze\n";
        break;
    default:
        std::cout << "thank you\n";
    }
}
`,
      out: 'silver\n',
    },
    half: {
      kind: 'compile',
      line: 6,
      code: prog`
#include <iostream>
#include <string>

int main() {
    int count = 1;
    std::string word = count == 1 ? "item";
    std::cout << count << " " << word << "\n";
}
`,
      shows: prog`
main.cpp: In function ‘int main()’:
main.cpp:6:43: error: expected ‘:’ before ‘;’ token
    6 |     std::string word = count == 1 ? "item";
      |                                           ^
      |                                           :
main.cpp:6:43: error: expected primary-expression before ‘;’ token`,
      match: 'expected ‘:’ before ‘;’ token',
      why: 'The choice needs both values: what if the answer is no?',
      fix: prog`
#include <iostream>
#include <string>

int main() {
    int count = 1;
    std::string word = count == 1 ? "item" : "items";
    std::cout << count << " " << word << "\n";
}
`,
      out: '1 item\n',
    },
    dangling: {
      kind: 'wrong',
      line: [6, 9],
      code: prog`
#include <iostream>

int main() {
    int ticket = 1;
    int age = 12;
    if (ticket == 1)
        if (age >= 18)
            std::cout << "come in\n";
    else
        std::cout << "buy a ticket\n";
    std::cout << "done\n";
}
`,
      shows: 'buy a ticket\ndone\n',
      why: 'An else belongs to the nearest if, however it is indented. Braces put it where you mean it.',
      fix: prog`
#include <iostream>

int main() {
    int ticket = 1;
    int age = 12;
    if (ticket == 1) {
        if (age >= 18) {
            std::cout << "come in\n";
        }
    } else {
        std::cout << "buy a ticket\n";
    }
    std::cout << "done\n";
}
`,
      out: 'done\n',
    },
  },
  arrange: {
    grades: {
      before: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;`,
      lines: [
        '    if (marks >= 75) {',
        '        std::cout << "B\\n";',
        '    } else if (marks {{>=|>}} 40) {',
        '        std::cout << "D\\n";',
        '    } else {',
        '        std::cout << "F\\n";',
      ],
      after: prog`
    }
}
`,
      out: 'D\n',
    },
    price: {
      before: prog`
#include <iostream>

int main() {
    int age;
    std::cin >> age;`,
      lines: [
        '    int price = 20;',
        '    if (age {{<|<=}} 5) {',
        '        price = 0;',
        '    }',
        '    std::cout << price << "\\n";',
      ],
      after: prog`
}
`,
      out: '20\n',
    },
  },
  makes: {
    result: {
      starter: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    // add the other half
    if (marks >= 40) {
        std::cout << "pass\n";
    }
}
`,
      idiom: 'Give the 40 a name: `constexpr int pass_mark = 40;`.',
    },
    fare: {
      starter: prog`
#include <iostream>

int main() {
    int age;
    std::cin >> age;
    if (age < 5) {
        std::cout << "0\n";
    } else {
        std::cout << "20\n";
    }
}
`,
      idiom: '`} else if (age < 18) {` on one line keeps the chain flat, however long it gets.',
    },
    days: {
      starter: prog`
#include <iostream>

int main() {
    int day;
    std::cin >> day;
    switch (day) {
    case 7:
        std::cout << "weekend\n";
        break;
    default:
        std::cout << "weekday\n";
    }
}
`,
      idiom: 'Turn warnings on: `-Wextra` tells you about a forgotten `break`.',
    },
    bigger: {
      starter: prog`
#include <iostream>

int main() {
    int a, b;
    std::cin >> a >> b;
    int bigger = a;   // not always
    std::cout << bigger << "\n";
}
`,
      idiom: 'It comes with C++: `std::max(a, b)`, from `<algorithm>`.',
    },
    door: {
      starter: prog`
#include <iostream>

int main() {
    int ticket, age;
    std::cin >> ticket >> age;
    if (ticket == 1 && age >= 18) {
        std::cout << "come in\n";
    } else {
        std::cout << "buy a ticket\n";
    }
}
`,
      idiom: 'Often written flat, special cases first: `if (ticket != 1)`, `else if (age < 18)`, `else`.',
    },
  },
}
export default pack
