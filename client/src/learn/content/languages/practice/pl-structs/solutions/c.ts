import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  fits: prog`
#include <stdbool.h>
#include <stdio.h>

struct rect {
    int width;
    int height;
};

bool fits(struct rect parcel, struct rect box) {
    bool straight = parcel.width <= box.width && parcel.height <= box.height;
    bool turned = parcel.height <= box.width && parcel.width <= box.height;
    return straight || turned;
}

int main(void) {
    // This part reads the parcel and the box.
    struct rect parcel, box;
    if (scanf("%d %d %d %d", &parcel.width, &parcel.height, &box.width, &box.height) != 4) return 1;

    printf("%s\n", fits(parcel, box) ? "yes" : "no");
    return 0;
}
`,
  compass: prog`
#include <stdio.h>

enum direction { NORTH, EAST, SOUTH, WEST };

enum direction turned(enum direction d, char step) {
    if (step == 'R') {
        return (d + 1) % 4;
    }
    return (d + 3) % 4;
}

int main(void) {
    // This part reads the steps, one letter after the other.
    char steps[101];
    if (scanf("%100s", steps) != 1) return 1;

    const char *names[] = {"north", "east", "south", "west"};
    enum direction d = NORTH;
    for (int i = 0; steps[i] != '\0'; i++) d = turned(d, steps[i]);
    printf("%s\n", names[d]);
    return 0;
}
`,
  points: prog`
#include <stdio.h>
#include <stdlib.h>

struct team {
    char name[20];
    int points;
    int runs;
};

int by_place(const void *a, const void *b) {
    const struct team *s = a, *t = b;
    if (s->points != t->points) {
        return t->points - s->points;
    }
    return t->runs - s->runs;
}

int main(void) {
    // This part reads the teams.
    int n;
    struct team teams[50];
    if (scanf("%d", &n) != 1 || n > 50) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%19s %d %d", teams[i].name, &teams[i].points, &teams[i].runs) != 3) return 1;

    qsort(teams, n, sizeof teams[0], by_place);
    for (int i = 0; i < n; i++) printf("%s\n", teams[i].name);
    return 0;
}
`,
  rooms: prog`
#include <stdbool.h>
#include <stdio.h>

struct room {
    int number;
    int beds;
    bool taken;
};

int main(void) {
    // This part reads the rooms.
    int n;
    struct room rooms[50];
    if (scanf("%d", &n) != 1 || n > 50) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d %d", &rooms[i].number, &rooms[i].beds) != 2) return 1;
        rooms[i].taken = false;
    }

    // This part reads one group after the other.
    int group;
    while (scanf("%d", &group) == 1) {
        int best = -1;    // the place of the best room so far
        for (int i = 0; i < n; i++) {
            if (!rooms[i].taken && rooms[i].beds >= group) {
                if (best == -1 || rooms[i].beds < rooms[best].beds) {
                    best = i;
                }
            }
        }
        if (best == -1) {
            printf("none\n");
        } else {
            printf("%d\n", rooms[best].number);
            rooms[best].taken = true;
        }
    }
    return 0;
}
`,
}
export default solutions
