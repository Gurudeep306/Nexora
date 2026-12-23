import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, NUM, read, readTwo } from '../in/c'

const solutions: PackSolutions = {
  'every-start': main(
    readTwo +
      prog`
    char *at = strstr(text, w);
    if (at == NULL) {
        printf("none\n");
    }
    while (at != NULL) {
        printf("%d\n", (int)(at - text));
        at = strstr(at + 1, w);
    }
`,
  ),
  'after-at': main(
    read +
      prog`
    char *at = strchr(s, '@');
    if (at == NULL) {
        printf("none\n");
    } else {
        printf("%s\n", at + 1);
    }
`,
  ),
  'sum-fields': main(
    read +
      prog`
    int total = atoi(s);
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] == ',') {
            total += atoi(s + i + 1);    // an empty field gives 0
        }
    }
    printf("%d\n", total);
`,
    NUM,
  ),
  squeeze: main(
    read +
      prog`
    char out[200];
    int len = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        if (i == 0 || s[i] != s[i - 1]) {
            out[len++] = s[i];
        }
    }
    out[len] = '\0';
    printf("%s\n", out);
`,
  ),
  double: main(
    read +
      prog`
    char *end;
    long n = strtol(s, &end, 10);
    if (end == s || *end != '\0') {
        printf("bad\n");
    } else {
        printf("%ld\n", n * 2);
    }
`,
    NUM,
  ),
}
export default solutions
