import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'price-tag': prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char item[50];
    if (!fgets(item, sizeof item, stdin)) return 1;
    item[strcspn(item, "\n")] = '\0';

    int price;
    if (scanf("%d", &price) != 1) return 1;
    printf("%s costs %d rupees\n", item, price);
    return 0;
}
`,
  date: prog`
#include <stdio.h>

int main(void) {
    int day, month, year;
    if (scanf("%d %d %d", &day, &month, &year) != 3) return 1;
    printf("%d/%d/%d\n", day, month, year);
    return 0;
}
`,
  plates: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char dish[50];
    if (!fgets(dish, sizeof dish, stdin)) return 1;
    dish[strcspn(dish, "\n")] = '\0';

    double price, plates;
    if (scanf("%lf %lf", &price, &plates) != 2) return 1;
    printf("%s: %.2f\n", dish, price * plates);
    return 0;
}
`,
  tickets: prog`
#include <stdio.h>

int main(void) {
    int tickets, price;
    char name[50];
    if (scanf("%d %d %49[^\n]", &tickets, &price, name) != 3) return 1;
    printf("%s\n", name);
    printf("Total:%7d\n", tickets * price);
    return 0;
}
`,
}
export default solutions
