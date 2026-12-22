import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, NUMS } from '../in/c'

const solutions: PackSolutions = {
  groups: main(
    NUMS +
      prog`
    int i = 0;
    while (i < n) {
        int many = xs[i++];
        int sum = 0;
        for (int k = 0; k < many; k++) sum += xs[i++];
        printf("%d\n", sum);
    }
`,
  ),
  winners: main(
    prog`
    int n;
    if (scanf("%d", &n) != 1) return 1;
    struct row rows[50];
    for (int i = 0; i < n; i++) if (scanf("%19s", rows[i].name) != 1) return 1;
    for (int i = 0; i < n; i++) if (scanf("%d", &rows[i].mark) != 1) return 1;
    for (int i = 1; i < n; i++) {        // insertion sort: equal marks never pass each other
        struct row r = rows[i];
        int j = i;
        while (j > 0 && rows[j - 1].mark < r.mark) {
            rows[j] = rows[j - 1];
            j--;
        }
        rows[j] = r;
    }
    for (int i = 0; i < n; i++) printf("%d %s\n", i + 1, rows[i].name);
`,
    '',
    'struct row { char name[20]; int mark; };\n\n',
  ),
  sale: main(
    NUMS +
      prog`
    int total = 0;
    for (int i = 0; i < n; i++) {
        if (xs[i] < 100) continue;
        int price = xs[i] - 10;
        printf("%d\n", price);
        total += price;
    }
    printf("total %d\n", total);
`,
  ),
  mirror: main(
    prog`
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 1;
    int found = 0;
    for (int x = n + 1; found < k; x++) {
        if (turned(x) == x) {
            printf("%d\n", x);
            found++;
        }
    }
`,
    '',
    prog`
int turned(int x) {
    int r = 0;
    while (x > 0) {
        r = r * 10 + x % 10;
        x /= 10;
    }
    return r;
}

`,
  ),
  turns: main(
    prog`
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    while (a != 0 || b != 0) {
        int x = next(&a);
        if (x != 0) printf("%d\n", x);
        int y = next(&b);
        if (y != 0) printf("%d\n", y);
    }
`,
    '',
    prog`
// Hands out *x and moves it on. 0 means: it is over.
int next(int *x) {
    int now = *x;
    if (now <= 1) {
        *x = 0;
    } else {
        *x = now % 2 == 0 ? now / 2 : 3 * now + 1;
    }
    return now;
}

`,
  ),
}
export default solutions
