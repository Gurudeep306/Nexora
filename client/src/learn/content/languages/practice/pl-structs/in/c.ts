import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    fits: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

struct rect {
    int width;
    int height;
};

bool fits(struct rect parcel, struct rect box) {
    return parcel.width == box.width;    // your code here
}

int main(void) {
    // This part reads the parcel and the box.
    struct rect parcel, box;
    if (scanf("%d %d %d %d", &parcel.width, &parcel.height, &box.width, &box.height) != 4) return 1;

    printf("%s\n", fits(parcel, box) ? "yes" : "no");
    return 0;
}
`,
      idiom: 'Names for the two halves of the question, `straight` and `turned`, spare a comment.',
    },
    compass: {
      starter: prog`
#include <stdio.h>

enum direction { NORTH, EAST, SOUTH, WEST };

enum direction turned(enum direction d, char step) {
    return step == 'R' ? EAST : d;    // your code here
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
      idiom: 'An enum in C is a number, so `% 4` closes the circle. `d - 1` would go below NORTH.',
    },
    points: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

struct team {
    char name[20];
    int points;
    int runs;
};

int by_place(const void *a, const void *b) {
    const struct team *s = a, *t = b;
    return s->points - t->points;    // your code here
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
      idiom: 'The rule gives a number: below 0 means that the first team stands in front.',
    },
    rooms: {
      starter: prog`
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
        // your code here
        if (best == -1) {
            printf("none\n");
        } else {
            printf("%d\n", rooms[best].number);
            // and here
        }
    }
    return 0;
}
`,
      idiom: '`struct room r = rooms[best];` would be a copy. Change the room through `rooms[best]`, or through a pointer.',
    },
  },
}
export default pack
