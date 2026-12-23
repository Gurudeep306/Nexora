import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pump: prog`
#include <stdio.h>

int main(void) {
    // This part reads level.
    int level;
    if (scanf("%d", &level) != 1) return 1;

    if (level < 20) {
        printf("pump on\n");
    } else if (level > 90) {
        printf("pump off\n");
    } else {
        printf("wait\n");
    }
    return 0;
}
`,
  month: prog`
#include <stdio.h>

int main(void) {
    // This part reads month.
    int month;
    if (scanf("%d", &month) != 1) return 1;

    if (month < 1 || month > 12) {
        printf("no such month\n");
    } else if (month == 2) {
        printf("28\n");
    } else if (month == 4 || month == 6 || month == 9 || month == 11) {
        printf("30\n");
    } else {
        printf("31\n");
    }
    return 0;
}
`,
  'last-bus': prog`
#include <stdio.h>

int main(void) {
    // This part reads hour and minute.
    int hour, minute;
    if (scanf("%d %d", &hour, &minute) != 2) return 1;

    int left = 21 * 60 + 30 - (hour * 60 + minute);
    if (left > 0) {
        printf("%d\n", left);
    } else if (left == 0) {
        printf("now\n");
    } else {
        printf("gone\n");
    }
    return 0;
}
`,
  'ride-home': prog`
#include <stdio.h>

int main(void) {
    // This part reads km.
    int km;
    if (scanf("%d", &km) != 1) return 1;

    int auto_price = 25 * km;
    int taxi = 50;
    if (km > 4) {
        taxi += 12 * (km - 4);
    }
    if (auto_price < taxi) {
        printf("auto %d\n", auto_price);
    } else if (taxi < auto_price) {
        printf("taxi %d\n", taxi);
    } else {
        printf("same %d\n", taxi);
    }
    return 0;
}
`,
}
export default solutions
