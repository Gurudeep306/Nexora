import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  total: prog`
#include <stdio.h>

#define MOST 100

int total(const int amounts[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += amounts[i];
    return sum;
}

int main(void) {
    char command[10];
    char name[20];
    int amount;
    int amounts[MOST];
    int count = 0;
    while (scanf("%9s %19s %d", command, name, &amount) == 3) {
        amounts[count++] = amount;
    }
    printf("total %d\n", total(amounts, count));
    return 0;
}
`,
  refuse: prog`
#include <stdio.h>

#define MOST 100

int total(const int amounts[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += amounts[i];
    return sum;
}

int main(void) {
    char command[10];
    char name[20];
    int amount;
    int amounts[MOST];
    int count = 0;
    while (scanf("%9s %19s %d", command, name, &amount) == 3) {
        if (amount < 1) {
            printf("refused %d\n", amount);
            continue;
        }
        amounts[count++] = amount;
    }
    printf("total %d\n", total(amounts, count));
    return 0;
}
`,
  undo: prog`
#include <stdio.h>
#include <string.h>

#define MOST 100

int total(const int amounts[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += amounts[i];
    return sum;
}

int main(void) {
    char command[10];
    char name[20];
    int amount;
    int amounts[MOST];
    int count = 0;
    while (scanf("%9s", command) == 1) {
        if (strcmp(command, "undo") == 0) {
            if (count > 0) count--;
            continue;
        }
        scanf("%19s %d", name, &amount);
        if (amount < 1) {
            printf("refused %d\n", amount);
            continue;
        }
        amounts[count++] = amount;
    }
    printf("total %d\n", total(amounts, count));
    return 0;
}
`,
  groups: prog`
#include <stdio.h>
#include <string.h>

#define MOST 100
#define NAME 20

int total(const int amounts[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += amounts[i];
    return sum;
}

// The place of a name, or count when it is not there.
int find(char names[][NAME], int count, const char *name) {
    int i = 0;
    while (i < count && strcmp(names[i], name) != 0) i++;
    return i;
}

int main(void) {
    char command[10];
    char name[NAME];
    int amount;
    int amounts[MOST];
    int count = 0;
    char names[MOST][NAME];
    while (scanf("%9s", command) == 1) {
        if (strcmp(command, "undo") == 0) {
            if (count > 0) count--;
            continue;
        }
        scanf("%19s %d", name, &amount);
        if (amount < 1) {
            printf("refused %d\n", amount);
            continue;
        }
        strcpy(names[count], name);
        amounts[count++] = amount;
    }

    char groups[MOST][NAME];
    int sums[MOST] = {0};
    int group_count = 0;
    for (int i = 0; i < count; i++) {
        int at = find(groups, group_count, names[i]);
        if (at == group_count) strcpy(groups[group_count++], names[i]);
        sums[at] += amounts[i];
    }
    for (int i = 0; i < group_count; i++) {
        printf("%s %d\n", groups[i], sums[i]);
    }
    printf("total %d\n", total(amounts, count));
    return 0;
}
`,
  order: prog`
#include <stdio.h>
#include <string.h>

#define MOST 100
#define NAME 20

int total(const int amounts[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += amounts[i];
    return sum;
}

// The place of a name, or count when it is not there.
int find(char names[][NAME], int count, const char *name) {
    int i = 0;
    while (i < count && strcmp(names[i], name) != 0) i++;
    return i;
}

int largest(const int sums[], int count) {
    int best = 0;
    for (int i = 1; i < count; i++) {
        if (sums[i] > sums[best]) best = i;
    }
    return best;
}

int main(void) {
    char command[10];
    char name[NAME];
    int amount;
    int amounts[MOST];
    int count = 0;
    char names[MOST][NAME];
    while (scanf("%9s", command) == 1) {
        if (strcmp(command, "undo") == 0) {
            if (count > 0) count--;
            continue;
        }
        scanf("%19s %d", name, &amount);
        if (amount < 1) {
            printf("refused %d\n", amount);
            continue;
        }
        strcpy(names[count], name);
        amounts[count++] = amount;
    }

    char groups[MOST][NAME];
    int sums[MOST] = {0};
    int group_count = 0;
    for (int i = 0; i < count; i++) {
        int at = find(groups, group_count, names[i]);
        if (at == group_count) strcpy(groups[group_count++], names[i]);
        sums[at] += amounts[i];
    }
    for (int i = 0; i < group_count; i++) {
        int best = largest(sums, group_count);
        printf("%s %d\n", groups[best], sums[best]);
        sums[best] = 0; // printed
    }
    printf("total %d\n", total(amounts, count));
    return 0;
}
`,
  limits: prog`
#include <stdio.h>
#include <string.h>

#define MOST 100
#define NAME 20

int total(const int amounts[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += amounts[i];
    return sum;
}

// The place of a name, or count when it is not there.
int find(char names[][NAME], int count, const char *name) {
    int i = 0;
    while (i < count && strcmp(names[i], name) != 0) i++;
    return i;
}

int largest(const int sums[], int count) {
    int best = 0;
    for (int i = 1; i < count; i++) {
        if (sums[i] > sums[best]) best = i;
    }
    return best;
}

int main(void) {
    char command[10];
    char name[NAME];
    int amount;
    int amounts[MOST];
    int count = 0;
    char names[MOST][NAME];
    char limited[MOST][NAME];
    int limits[MOST];
    int limit_count = 0;
    while (scanf("%9s", command) == 1) {
        if (strcmp(command, "undo") == 0) {
            if (count > 0) count--;
            continue;
        }
        scanf("%19s %d", name, &amount);
        if (strcmp(command, "limit") == 0) {
            int at = find(limited, limit_count, name);
            if (at == limit_count) strcpy(limited[limit_count++], name);
            limits[at] = amount;
            continue;
        }
        if (amount < 1) {
            printf("refused %d\n", amount);
            continue;
        }
        strcpy(names[count], name);
        amounts[count++] = amount;
    }

    char groups[MOST][NAME];
    int sums[MOST] = {0};
    int group_count = 0;
    for (int i = 0; i < count; i++) {
        int at = find(groups, group_count, names[i]);
        if (at == group_count) strcpy(groups[group_count++], names[i]);
        sums[at] += amounts[i];
    }
    for (int i = 0; i < group_count; i++) {
        int best = largest(sums, group_count);
        printf("%s %d", groups[best], sums[best]);
        int at = find(limited, limit_count, groups[best]);
        if (at < limit_count && sums[best] > limits[at]) {
            printf(" over by %d", sums[best] - limits[at]);
        }
        printf("\n");
        sums[best] = 0; // printed
    }
    printf("total %d\n", total(amounts, count));
    return 0;
}
`,
  count: prog`
#include <stdio.h>
#include <string.h>

#define SPACE " \t\n"

int main(void) {
    char line[200];
    int lines = 0;
    int words = 0;
    while (fgets(line, sizeof line, stdin)) {
        lines++;
        for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {
            words++;
        }
    }

    printf("lines %d\n", lines);
    printf("words %d\n", words);
    return 0;
}
`,
  clean: prog`
#include <ctype.h>
#include <stdio.h>
#include <string.h>

#define SPACE " \t\n"
#define MOST 200
#define LONG 30

// Keeps only the letters, in small. Returns how many are left.
int clean(char *word) {
    int kept = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        if (isalpha((unsigned char)word[i])) word[kept++] = (char)tolower((unsigned char)word[i]);
    }
    word[kept] = '\0';
    return kept;
}

// The place of a word, or count when it is not there.
int find(char words[][LONG], int count, const char *word) {
    int i = 0;
    while (i < count && strcmp(words[i], word) != 0) i++;
    return i;
}

int main(void) {
    char line[200];
    int lines = 0;
    int words = 0;
    char different[MOST][LONG];
    int counts[MOST] = {0};
    int size = 0;
    while (fgets(line, sizeof line, stdin)) {
        lines++;
        for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {
            if (clean(word) == 0) continue;
            words++;
            int at = find(different, size, word);
            if (at == size) strcpy(different[size++], word);
            counts[at]++;
        }
    }

    printf("lines %d\n", lines);
    printf("words %d\n", words);
    printf("different %d\n", size);
    return 0;
}
`,
  top: prog`
#include <ctype.h>
#include <stdio.h>
#include <string.h>

#define SPACE " \t\n"
#define MOST 200
#define LONG 30
#define TOP 3

// Keeps only the letters, in small. Returns how many are left.
int clean(char *word) {
    int kept = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        if (isalpha((unsigned char)word[i])) word[kept++] = (char)tolower((unsigned char)word[i]);
    }
    word[kept] = '\0';
    return kept;
}

// The place of a word, or count when it is not there.
int find(char words[][LONG], int count, const char *word) {
    int i = 0;
    while (i < count && strcmp(words[i], word) != 0) i++;
    return i;
}

int main(void) {
    char line[200];
    int lines = 0;
    int words = 0;
    char different[MOST][LONG];
    int counts[MOST] = {0};
    int size = 0;
    while (fgets(line, sizeof line, stdin)) {
        lines++;
        for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {
            if (clean(word) == 0) continue;
            words++;
            int at = find(different, size, word);
            if (at == size) strcpy(different[size++], word);
            counts[at]++;
        }
    }

    printf("lines %d\n", lines);
    printf("words %d\n", words);
    printf("different %d\n", size);
    for (int n = 0; n < TOP && n < size; n++) {
        int best = 0;
        for (int i = 1; i < size; i++) {
            int more = counts[i] - counts[best];
            if (more > 0 || (more == 0 && strcmp(different[i], different[best]) < 0)) best = i;
        }
        printf("%s %d\n", different[best], counts[best]);
        counts[best] = 0; // printed
    }
    return 0;
}
`,
  ignore: prog`
#include <ctype.h>
#include <stdio.h>
#include <string.h>

#define SPACE " \t\n"
#define MOST 200
#define LONG 30
#define TOP 3

// Keeps only the letters, in small. Returns how many are left.
int clean(char *word) {
    int kept = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        if (isalpha((unsigned char)word[i])) word[kept++] = (char)tolower((unsigned char)word[i]);
    }
    word[kept] = '\0';
    return kept;
}

// The place of a word, or count when it is not there.
int find(char words[][LONG], int count, const char *word) {
    int i = 0;
    while (i < count && strcmp(words[i], word) != 0) i++;
    return i;
}

int main(void) {
    char line[200];
    int lines = 0;
    int words = 0;
    char different[MOST][LONG];
    int counts[MOST] = {0};
    int size = 0;
    char ignored[MOST][LONG];
    int ignored_count = 0;

    fgets(line, sizeof line, stdin);
    for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {
        clean(word);
        strcpy(ignored[ignored_count++], word);
    }
    while (fgets(line, sizeof line, stdin)) {
        lines++;
        for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {
            if (clean(word) == 0) continue;
            words++;
            int at = find(different, size, word);
            if (at == size) strcpy(different[size++], word);
            counts[at]++;
        }
    }

    printf("lines %d\n", lines);
    printf("words %d\n", words);
    printf("different %d\n", size);
    for (int i = 0; i < ignored_count; i++) {
        int at = find(different, size, ignored[i]);
        if (at < size) counts[at] = 0; // never one of the most used
    }
    for (int n = 0; n < TOP && n < size; n++) {
        int best = 0;
        for (int i = 1; i < size; i++) {
            int more = counts[i] - counts[best];
            if (more > 0 || (more == 0 && strcmp(different[i], different[best]) < 0)) best = i;
        }
        if (counts[best] == 0) break;
        printf("%s %d\n", different[best], counts[best]);
        counts[best] = 0; // printed
    }
    return 0;
}
`,
  where: prog`
#include <ctype.h>
#include <stdio.h>
#include <string.h>

#define SPACE " \t\n"
#define MOST 200
#define LONG 30
#define TOP 3

// Keeps only the letters, in small. Returns how many are left.
int clean(char *word) {
    int kept = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        if (isalpha((unsigned char)word[i])) word[kept++] = (char)tolower((unsigned char)word[i]);
    }
    word[kept] = '\0';
    return kept;
}

// The place of a word, or count when it is not there.
int find(char words[][LONG], int count, const char *word) {
    int i = 0;
    while (i < count && strcmp(words[i], word) != 0) i++;
    return i;
}

int main(void) {
    char line[200];
    int lines = 0;
    int words = 0;
    char different[MOST][LONG];
    int counts[MOST] = {0};
    int size = 0;
    char ignored[MOST][LONG];
    int ignored_count = 0;
    int found_on[MOST][MOST];
    int found_count[MOST] = {0};

    fgets(line, sizeof line, stdin);
    for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {
        clean(word);
        strcpy(ignored[ignored_count++], word);
    }
    while (fgets(line, sizeof line, stdin)) {
        lines++;
        for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {
            if (clean(word) == 0) continue;
            words++;
            int at = find(different, size, word);
            if (at == size) strcpy(different[size++], word);
            counts[at]++;
            int seen = found_count[at];
            if (seen == 0 || found_on[at][seen - 1] != lines) found_on[at][found_count[at]++] = lines;
        }
    }

    printf("lines %d\n", lines);
    printf("words %d\n", words);
    printf("different %d\n", size);
    for (int i = 0; i < ignored_count; i++) {
        int at = find(different, size, ignored[i]);
        if (at < size) counts[at] = 0; // never one of the most used
    }
    for (int n = 0; n < TOP && n < size; n++) {
        int best = 0;
        for (int i = 1; i < size; i++) {
            int more = counts[i] - counts[best];
            if (more > 0 || (more == 0 && strcmp(different[i], different[best]) < 0)) best = i;
        }
        if (counts[best] == 0) break;
        printf("%s %d:", different[best], counts[best]);
        for (int i = 0; i < found_count[best]; i++) printf(" %d", found_on[best][i]);
        printf("\n");
        counts[best] = 0; // printed
    }
    return 0;
}
`,
  lengths: prog`
#include <ctype.h>
#include <stdio.h>
#include <string.h>

#define SPACE " \t\n"
#define MOST 200
#define LONG 30
#define TOP 3

// Keeps only the letters, in small. Returns how many are left.
int clean(char *word) {
    int kept = 0;
    for (int i = 0; word[i] != '\0'; i++) {
        if (isalpha((unsigned char)word[i])) word[kept++] = (char)tolower((unsigned char)word[i]);
    }
    word[kept] = '\0';
    return kept;
}

// The place of a word, or count when it is not there.
int find(char words[][LONG], int count, const char *word) {
    int i = 0;
    while (i < count && strcmp(words[i], word) != 0) i++;
    return i;
}

int main(void) {
    char line[200];
    int lines = 0;
    int words = 0;
    char different[MOST][LONG];
    int counts[MOST] = {0};
    int size = 0;
    char ignored[MOST][LONG];
    int ignored_count = 0;
    int found_on[MOST][MOST];
    int found_count[MOST] = {0};
    int lengths[LONG] = {0};

    fgets(line, sizeof line, stdin);
    for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {
        clean(word);
        strcpy(ignored[ignored_count++], word);
    }
    while (fgets(line, sizeof line, stdin)) {
        lines++;
        for (char *word = strtok(line, SPACE); word; word = strtok(NULL, SPACE)) {
            int length = clean(word);
            if (length == 0) continue;
            words++;
            int at = find(different, size, word);
            if (at == size) strcpy(different[size++], word);
            counts[at]++;
            int seen = found_count[at];
            if (seen == 0 || found_on[at][seen - 1] != lines) found_on[at][found_count[at]++] = lines;
            lengths[length]++;
        }
    }

    printf("lines %d\n", lines);
    printf("words %d\n", words);
    printf("different %d\n", size);
    for (int i = 0; i < ignored_count; i++) {
        int at = find(different, size, ignored[i]);
        if (at < size) counts[at] = 0; // never one of the most used
    }
    for (int n = 0; n < TOP && n < size; n++) {
        int best = 0;
        for (int i = 1; i < size; i++) {
            int more = counts[i] - counts[best];
            if (more > 0 || (more == 0 && strcmp(different[i], different[best]) < 0)) best = i;
        }
        if (counts[best] == 0) break;
        printf("%s %d:", different[best], counts[best]);
        for (int i = 0; i < found_count[best]; i++) printf(" %d", found_on[best][i]);
        printf("\n");
        counts[best] = 0; // printed
    }
    for (int length = 1; length < LONG; length++) {
        if (lengths[length] == 0) continue;
        printf("%d ", length);
        for (int i = 0; i < lengths[length]; i++) printf("#");
        printf("\n");
    }
    return 0;
}
`,
  place: prog`
#include <stdio.h>
#include <string.h>

#define SIDE 40

int main(void) {
    int rows;
    char grid[SIDE][SIDE];
    scanf("%d", &rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        scanf("%39s", grid[i]);
        char *start = strchr(grid[i], '@');
        if (start) {
            r = i;
            c = (int)(start - grid[i]);
        }
    }
    printf("at %d %d\n", r + 1, c + 1);
    return 0;
}
`,
  walk: prog`
#include <stdio.h>
#include <string.h>

#define SIDE 40

const char DIRECTIONS[] = "nesw";
const int DOWN[] = {-1, 0, 1, 0};
const int RIGHT[] = {0, 1, 0, -1};

int can_enter(char grid[][SIDE], int rows, int r, int c) {
    if (r < 0 || r == rows || c < 0 || grid[r][c] == '\0') return 0;
    return grid[r][c] != '#';
}

int main(void) {
    int rows;
    char grid[SIDE][SIDE];
    scanf("%d", &rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        scanf("%39s", grid[i]);
        char *start = strchr(grid[i], '@');
        if (start) {
            r = i;
            c = (int)(start - grid[i]);
        }
    }
    char moves[200];
    scanf("%199s", moves);
    for (int i = 0; moves[i] != '\0'; i++) {
        int way = (int)(strchr(DIRECTIONS, moves[i]) - DIRECTIONS);
        int down = DOWN[way];
        int right = RIGHT[way];
        if (!can_enter(grid, rows, r + down, c + right)) continue;
        r += down;
        c += right;
    }
    printf("at %d %d\n", r + 1, c + 1);
    return 0;
}
`,
  coins: prog`
#include <stdio.h>
#include <string.h>

#define SIDE 40

const char DIRECTIONS[] = "nesw";
const int DOWN[] = {-1, 0, 1, 0};
const int RIGHT[] = {0, 1, 0, -1};

int can_enter(char grid[][SIDE], int rows, int r, int c) {
    if (r < 0 || r == rows || c < 0 || grid[r][c] == '\0') return 0;
    return grid[r][c] != '#';
}

int main(void) {
    int rows;
    char grid[SIDE][SIDE];
    scanf("%d", &rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        scanf("%39s", grid[i]);
        char *start = strchr(grid[i], '@');
        if (start) {
            r = i;
            c = (int)(start - grid[i]);
        }
    }
    char moves[200];
    scanf("%199s", moves);
    int coins = 0;
    for (int i = 0; moves[i] != '\0'; i++) {
        int way = (int)(strchr(DIRECTIONS, moves[i]) - DIRECTIONS);
        int down = DOWN[way];
        int right = RIGHT[way];
        if (!can_enter(grid, rows, r + down, c + right)) continue;
        r += down;
        c += right;
        if (grid[r][c] == 'o') coins++;
        grid[r][c] = '.';
    }
    printf("at %d %d\n", r + 1, c + 1);
    printf("coins %d\n", coins);
    return 0;
}
`,
  door: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

#define SIDE 40

const char DIRECTIONS[] = "nesw";
const int DOWN[] = {-1, 0, 1, 0};
const int RIGHT[] = {0, 1, 0, -1};

bool can_enter(char grid[][SIDE], int rows, int r, int c, bool has_key) {
    if (r < 0 || r == rows || c < 0 || grid[r][c] == '\0') return false;
    if (grid[r][c] == 'D') return has_key;
    return grid[r][c] != '#';
}

int main(void) {
    int rows;
    char grid[SIDE][SIDE];
    scanf("%d", &rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        scanf("%39s", grid[i]);
        char *start = strchr(grid[i], '@');
        if (start) {
            r = i;
            c = (int)(start - grid[i]);
        }
    }
    char moves[200];
    scanf("%199s", moves);
    int coins = 0;
    bool has_key = false;
    for (int i = 0; moves[i] != '\0'; i++) {
        int way = (int)(strchr(DIRECTIONS, moves[i]) - DIRECTIONS);
        int down = DOWN[way];
        int right = RIGHT[way];
        if (!can_enter(grid, rows, r + down, c + right, has_key)) continue;
        r += down;
        c += right;
        if (grid[r][c] == 'o') coins++;
        if (grid[r][c] == 'k') has_key = true;
        grid[r][c] = '.';
    }
    printf("at %d %d\n", r + 1, c + 1);
    printf("coins %d\n", coins);
    return 0;
}
`,
  lamp: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

#define SIDE 40

const char DIRECTIONS[] = "nesw";
const int DOWN[] = {-1, 0, 1, 0};
const int RIGHT[] = {0, 1, 0, -1};

bool can_enter(char grid[][SIDE], int rows, int r, int c, bool has_key) {
    if (r < 0 || r == rows || c < 0 || grid[r][c] == '\0') return false;
    if (grid[r][c] == 'D') return has_key;
    return grid[r][c] != '#';
}

int main(void) {
    int rows;
    char grid[SIDE][SIDE];
    scanf("%d", &rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        scanf("%39s", grid[i]);
        char *start = strchr(grid[i], '@');
        if (start) {
            r = i;
            c = (int)(start - grid[i]);
        }
    }
    char moves[200];
    scanf("%199s", moves);
    int oil;
    scanf("%d", &oil);
    int coins = 0;
    bool has_key = false;
    int steps = 0;
    const char *end = "inside";
    for (int i = 0; moves[i] != '\0'; i++) {
        int way = (int)(strchr(DIRECTIONS, moves[i]) - DIRECTIONS);
        int down = DOWN[way];
        int right = RIGHT[way];
        if (!can_enter(grid, rows, r + down, c + right, has_key)) continue;
        r += down;
        c += right;
        steps++;
        if (grid[r][c] == 'o') coins++;
        if (grid[r][c] == 'k') has_key = true;
        if (grid[r][c] == 'X') {
            end = "out";
            break;
        }
        grid[r][c] = '.';
        if (steps == oil) {
            end = "dark";
            break;
        }
    }
    printf("at %d %d\n", r + 1, c + 1);
    printf("coins %d\n", coins);
    printf("%s, steps %d\n", end, steps);
    return 0;
}
`,
  draw: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

#define SIDE 40

const char DIRECTIONS[] = "nesw";
const int DOWN[] = {-1, 0, 1, 0};
const int RIGHT[] = {0, 1, 0, -1};

bool can_enter(char grid[][SIDE], int rows, int r, int c, bool has_key) {
    if (r < 0 || r == rows || c < 0 || grid[r][c] == '\0') return false;
    if (grid[r][c] == 'D') return has_key;
    return grid[r][c] != '#';
}

int main(void) {
    int rows;
    char grid[SIDE][SIDE];
    scanf("%d", &rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        scanf("%39s", grid[i]);
        char *start = strchr(grid[i], '@');
        if (start) {
            r = i;
            c = (int)(start - grid[i]);
        }
    }
    char moves[200];
    scanf("%199s", moves);
    int oil;
    scanf("%d", &oil);
    grid[r][c] = '.';
    int coins = 0;
    bool has_key = false;
    int steps = 0;
    const char *end = "inside";
    for (int i = 0; moves[i] != '\0'; i++) {
        int way = (int)(strchr(DIRECTIONS, moves[i]) - DIRECTIONS);
        int down = DOWN[way];
        int right = RIGHT[way];
        if (!can_enter(grid, rows, r + down, c + right, has_key)) continue;
        r += down;
        c += right;
        steps++;
        if (grid[r][c] == 'o') coins++;
        if (grid[r][c] == 'k') has_key = true;
        if (grid[r][c] == 'X') {
            end = "out";
            break;
        }
        grid[r][c] = '.';
        if (steps == oil) {
            end = "dark";
            break;
        }
    }
    printf("at %d %d\n", r + 1, c + 1);
    printf("coins %d\n", coins);
    printf("%s, steps %d\n", end, steps);
    grid[r][c] = '@';
    for (int i = 0; i < rows; i++) printf("%s\n", grid[i]);
    return 0;
}
`,
}
export default solutions
