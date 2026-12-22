import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  bulk: prog`
#include <stdio.h>

// ---- prices ----
int total(int price, int quantity) {
    int amount = price * quantity;
    if (quantity >= 5) amount -= 10;
    return amount;
}

// ---- main ----
int main(void) {
    int price, quantity;
    scanf("%d %d", &price, &quantity);
    printf("%d\n", total(price, quantity));
    return 0;
}
`,
  wallet: prog`
#include <stdio.h>

// ---- the module ----
static int balance = 100;

int take(int amount) {
    if (amount > balance) return -1;
    balance -= amount;
    return balance;
}

// ---- main ----
int main(void) {
    int amount;
    while (scanf("%d", &amount) == 1) {
        printf("%d\n", take(amount));
    }
    return 0;
}
`,
  once: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char loaded[50][30];
    int count = 0;
    char name[30];
    while (scanf("%29s", name) == 1) {
        int known = 0;
        for (int i = 0; i < count; i++) {
            if (strcmp(loaded[i], name) == 0) known = 1;
        }
        if (known) {
            printf("keep %s\n", name);
        } else {
            printf("load %s\n", name);
            strcpy(loaded[count], name);
            count++;
        }
    }
    return 0;
}
`,
  pairs: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char user[50][30], used[50][30];
    int n = 0;
    while (n < 50 && scanf("%29s %29s", user[n], used[n]) == 2) n++;

    int circle = 0;
    for (int i = 0; i < n; i++) {
        for (int k = 0; k < n; k++) {
            if (strcmp(user[i], used[k]) == 0 && strcmp(used[i], user[k]) == 0) circle = 1;
        }
    }
    printf("%s\n", circle ? "circle" : "fine");
    return 0;
}
`,
}
export default solutions
