import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'c',
  starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char place[41];
    if (!fgets(place, sizeof place, stdin)) return 1;
    place[strcspn(place, "\n")] = '\0';

    printf("%s\n", place);
    return 0;
}
`,
  idioms: {
    read: 'One `scanf` reads both numbers: `"%d %d"`. It answers how many it could read.',
    share: 'Two `int` divided give an `int`, so nothing has to be cut off.',
    tip: 'Dividing by `100.0` makes the whole sum a `double`. Print it with `%.2f`.',
    tidy: 'Width and digits in one gap: `%10.2f`.',
    notes: 'Take the notes off step by step: `amount %= 500`.',
    secret: 'A `char` is a small number, so `letter - \'A\'` is its place in the alphabet.',
  },
  tasks: {
    notes: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int amount;
    if (scanf("%d", &amount) != 1) return 1;

    printf("%d\n", amount);
    return 0;
}
`,
    },
    secret: {
      starter: prog`
#include <stdio.h>

int main(void) {
    char letter;
    int k;
    if (scanf("%c %d", &letter, &k) != 2) return 1;

    printf("%c %d\n", letter, k);
    return 0;
}
`,
    },
  },
  questions: {
    copy: { code: 'int a = {=a};\nint b = a;\na = a + {=c};\nprintf("%d %d\\n", b, a);' },
    bits: { code: 'int a = {=a};\nint b = {=b};\nprintf("%d %d %d\\n", a & b, a | b, a ^ b);' },
    average: { code: 'int a = {=a};\nint b = {=b};\ndouble average = (a + b) / 2;\nprintf("%.1f\\n", average);', line: 3, fix: 'double average = (a + b) / 2.0;', why: 'Two `int` divided give an `int`: the half is lost before it reaches the `double`.' },
    join: { code: 'char text[20] = "{=a}";\nstrcat(text, "{=b}");\nprintf("%s\\n", text);' },
    update: { code: 'int x = {=x};\nint y = x * 2;\nx = y - 1;\ny = y + x;\nprintf("%d %d\\n", x, y);' },
    'read-two': { code: 'int a = 0, b = 0;\nif (scanf("%d", &a) != 1) return 1;\nif (scanf("%d", &a) != 1) return 1;\nprintf("%d\\n", a + b);', line: 3, fix: 'if (scanf("%d", &b) != 1) return 1;', why: 'The second number lands in `a` again and wipes out the first. `b` never gets one.' },
    divide: { code: 'int a = {=a};\nint b = {=b};\nprintf("%d %d\\n", a / b, a % b);' },
    letter: { code: 'char letter = \'{=a}\';\nletter = letter + {=k};\nprintf("%c\\n", letter);' },
    equal: { code: 'double a = {=a};\ndouble b = {=b};\nprintf("%d\\n", a + b == {=s});', prints: ['0\n', '1\n'] },
    shift: { code: 'int n = {=n};\nprintf("%d %d\\n", n << {=k}, n >> 1);' },
  },
}
export default pack
