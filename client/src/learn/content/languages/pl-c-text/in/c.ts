import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* string.h and ctype.h. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-txt-len': prog`
char s[8] = "{=w}";        // @start
size_t n = 0;
while (s[n] != '\0')       // @stop
    n++;                   // @walk
printf("%zu\n", n);        // @after
`,
    'pl-c-txt-copy': prog`
char to[8] = "horse";      // @start
strcpy(to, "{=w}");        // @copy,end
printf("%s\n", to);        // @after
`,
    'pl-c-txt-cmp': prog`
char a[] = "{=a}";         // @start
char b[] = "{=b}";         // @start
int i = 0;
while (a[i] && a[i] == b[i])
    i++;                   // @same
int d = a[i] - b[i];       // @diff
// the sign of d counts   @after
`,
    'pl-c-txt-kind': prog`
int n[4] = {0};            // @start
for (int i = 0; s[i]; i++) {
    unsigned char c = s[i];
    if (isalpha(c))
        n[0]++;            // @alpha
    else if (isdigit(c))
        n[1]++;            // @digit
    else if (isspace(c))
        n[2]++;            // @space
    else
        n[3]++;            // @other
}                          // @after
`,
    'pl-c-txt-tok': prog`
char s[] = "{=s}";         // @start
char *w = strtok(s, ",");  // @first
while (w != NULL) {        // @end
    printf("%s\n", w);
    w = strtok(NULL, ","); // @next
}
printf("s is %s\n", s);    // @after
`,
  },
  syntax: {
    end: [
      ['char s[6]', 'room for 6 characters'],
      ' = ',
      ['"chai"', '4 letters, and an end mark C adds'],
      ';\n',
      ['strlen(s)', 'counts up to the end mark: 4'],
      ';\n',
      ['sizeof s', 'the whole room: 6'],
      ';\ns[2] = ',
      ["'\\0'", 'end the text here: ch'],
      ';',
    ],
    copy: [
      ['strcpy(to, from);', 'copies all, and does not check the room'],
      '\n\nint want = snprintf(to, ',
      ['sizeof to', 'the room: it never writes more'],
      ', ',
      ['"%s"', 'a pattern, as in printf'],
      ', from);\nif (',
      ['want >= (int)sizeof to', 'it did not fit, so it was cut'],
      ')\n    printf("cut\\n");',
    ],
    compare: [
      'if (',
      ['strcmp(a, b)', 'below 0, 0 or above 0'],
      ' ',
      ['== 0', '0 means: no difference'],
      ') printf("same\\n");\nif (strcmp(a, b) ',
      ['< 0', 'a comes before b'],
      ') printf("a first\\n");\nif (',
      ['strncmp(a, "www.", 4)', 'looks at the first 4 characters only'],
      ' == 0) printf("web\\n");',
    ],
    ctype: [
      '#include <ctype.h>\n\n',
      ['unsigned char c', 'never negative, as these functions need'],
      ' = s[i];\nif (',
      ['isalpha(c)', 'a letter? 0 means no'],
      ') …\nif (',
      ['isspace(c)', 'a space, a tab or a newline?'],
      ') …\ns[i] = ',
      ['toupper(c)', 'hands back the capital'],
      ';',
    ],
    tokens: [
      'char *w = strtok(',
      ['s', 'the text; it will be changed'],
      ', ',
      ['" ,"', 'cut at a space or at a comma'],
      ');\nwhile (',
      ['w != NULL', 'NULL: no piece is left'],
      ') {\n    printf("%s\\n", w);\n    w = strtok(',
      ['NULL', 'go on in the same text'],
      ', " ,");\n}',
    ],
  },
  bridge: {},
  labs: {
    cut: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[20] = "masala chai";
    s[6] = '\0';
    printf("%s %zu\n", s, strlen(s));
    return 0;
}
`,
      out: 'masala 6\n',
    },
    badge: {
      code: prog`
#include <stdio.h>

void print_badge(const char *name) {
    char badge[6];
    int want = snprintf(badge, sizeof badge, "%s", name);
    printf("%s %d\n", badge, want);
}

int main(void) {
    print_badge("Lakshmi");
    return 0;
}
`,
      out: 'Laksh 7\n',
    },
    'two-teas': {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char cup1[] = "tea", cup2[] = "tea";
    const char *a = cup1, *b = cup2;
    printf("%d %d\n", a == b, strcmp(a, b) == 0);
    return 0;
}
`,
      out: '0 1\n',
    },
    upper: {
      code: prog`
#include <ctype.h>
#include <stdio.h>

int main(void) {
    unsigned char c = 'q';
    toupper(c);
    printf("%c ", c);
    c = toupper(c);
    printf("%c\n", c);
    return 0;
}
`,
      out: 'q Q\n',
    },
    gap: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[] = "a,,b";
    int pieces = 0;
    for (char *w = strtok(s, ","); w != NULL; w = strtok(NULL, ",")) {
        pieces++;
    }
    printf("%d\n", pieces);
    return 0;
}
`,
      out: '2\n',
    },
  },
  breaks: {
    'by-hand': {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char from[] = "cat";
    char to[10] = "elephant";
    for (size_t i = 0; i < strlen(from); i++) {
        to[i] = from[i];
    }
    printf("%s\n", to);
    return 0;
}
`,
      line: [7, 9],
      kind: 'wrong',
      shows: 'catphant\n',
      why: 'strlen does not count the end mark, so it was not copied. The old text goes on after the t.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char from[] = "cat";
    char to[10] = "elephant";
    for (size_t i = 0; i <= strlen(from); i++) {
        to[i] = from[i];
    }
    printf("%s\n", to);
    return 0;
}
`,
      out: 'cat\n',
    },
    seat: {
      code: prog`
#include <stdio.h>

int main(void) {
    char seat[10];
    seat = "A12";
    printf("seat %s\n", seat);
    return 0;
}
`,
      line: 5,
      kind: 'compile',
      shows: 'main.c:5:10: error: assignment to expression with array type',
      match: 'assignment to expression with array type',
      why: 'An array cannot be given a new value with =. Only at its birth may you write = "A12". After that, the letters have to be copied.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char seat[10];
    strcpy(seat, "A12");
    printf("seat %s\n", seat);
    return 0;
}
`,
      out: 'seat A12\n',
    },
    door: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *word = "mango";
    if (strcmp(word, "mango")) {
        printf("come in\n");
    } else {
        printf("wrong word\n");
    }
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'wrong word\n',
      why: 'For equal texts strcmp gives 0, and 0 counts as no. Say what you mean: == 0.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *word = "mango";
    if (strcmp(word, "mango") == 0) {
        printf("come in\n");
    } else {
        printf("wrong word\n");
    }
    return 0;
}
`,
      out: 'come in\n',
    },
    count: {
      code: prog`
#include <ctype.h>
#include <stdio.h>

int main(void) {
    const char *s = "B4 Pune 9";
    int letters = 0;
    for (int i = 2; s[i] != '\0'; i++) {
        if (isalpha((unsigned char)s[i]) == 1) letters++;
    }
    printf("%d letters\n", letters);
    return 0;
}
`,
      line: 8,
      kind: 'wrong',
      shows: '0 letters\n',
      why: 'isalpha says yes with some number that is not 0. Here it is 1024. Ask if (isalpha(…)), without == 1.',
      fix: prog`
#include <ctype.h>
#include <stdio.h>

int main(void) {
    const char *s = "B4 Pune 9";
    int letters = 0;
    for (int i = 2; s[i] != '\0'; i++) {
        if (isalpha((unsigned char)s[i])) letters++;
    }
    printf("%d letters\n", letters);
    return 0;
}
`,
      out: '4 letters\n',
    },
    after: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[] = "we like chai";
    int words = 0;
    for (char *w = strtok(s, " "); w != NULL; w = strtok(NULL, " ")) {
        words++;
    }
    printf("%d words in: %s\n", words, s);
    return 0;
}
`,
      line: [7, 5],
      kind: 'wrong',
      shows: '3 words in: we\n',
      why: 'strtok wrote end marks over the spaces, so s ends after we. Cut a copy, and keep the text.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[] = "we like chai";
    char copy[sizeof s];
    strcpy(copy, s);
    int words = 0;
    for (char *w = strtok(copy, " "); w != NULL; w = strtok(NULL, " ")) {
        words++;
    }
    printf("%d words in: %s\n", words, s);
    return 0;
}
`,
      out: '3 words in: we like chai\n',
    },
  },
  arrange: {
    trim: {
      before: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char s[] = "wow!!!";',
      lines: ['    size_t n = strlen(s);', "    while (n > 0 && s[{{n - 1|n}}] == '!')", '        n--;', "    s[n] = {{'\\0'|'0'}};", '    printf("%s\\n", s);'],
      after: '    return 0;\n}',
      out: 'wow\n',
    },
    'all-digits': {
      before: '#include <ctype.h>\n#include <stdbool.h>\n#include <stdio.h>\n\nbool all_digits(const char *s) {',
      lines: ["    for (int i = 0; s[i] != '\\0'; i++)", '        if ({{!isdigit|isdigit}}((unsigned char)s[i]))', '            return false;', '    return true;'],
      after: '}\n\nint main(void) {\n    printf("%s\\n", all_digits("2027") ? "yes" : "no");\n    printf("%s\\n", all_digits("20a7") ? "yes" : "no");\n    return 0;\n}',
      out: 'yes\nno\n',
    },
  },
  makes: {
    'first-word': {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[100];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;
    s[strcspn(s, "\n")] = '\0';    // the end of the line goes

    // end the text after its first word
    printf("%s %zu\n", s, strlen(s));
    return 0;
}
`,
      idiom: "`s[strcspn(s, \" \")] = '\\0';` does it in one line: strcspn finds the first space, or the end.",
    },
    label: {
      starter: prog`
#include <stdio.h>

int main(void) {
    char first[50], last[50], label[12];
    if (scanf("%49s %49s", first, last) != 2) return 1;

    label[0] = '\0';
    // your code here
    printf("%s\n", label);
    return 0;
}
`,
      idiom: 'Give `sizeof label`, never the number 12. If the array changes, the limit changes with it.',
    },
    'first-name': {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char word[50], best[50] = "";
    while (scanf("%49s", word) == 1) {
        // is word better than best?
    }
    printf("%s\n", best);
    return 0;
}
`,
      idiom: 'Read the first word straight into best, before the loop. Then no empty text gets in the way.',
    },
    title: {
      starter: prog`
#include <ctype.h>
#include <stdio.h>

int main(void) {
    char s[100];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;

    for (int i = 0; s[i] != '\0'; i++) {
        unsigned char c = s[i];
        s[i] = c;    // capital or small?
    }
    printf("%s", s);
    return 0;
}
`,
      idiom: 'Use `isspace` for the test, and a tab starts a new word too.',
    },
    sum: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char s[100];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;

    int total = 0;
    // your code here
    printf("%d\n", total);
    return 0;
}
`,
      idiom: 'A `for` holds all three parts of a strtok loop. `strtol` also says where the number ended.',
    },
  },
}
export default pack
