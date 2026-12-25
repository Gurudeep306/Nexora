import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    'on-top': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads the new message, and puts the rest into news.txt.
    char fresh[100];
    if (fgets(fresh, sizeof fresh, stdin) == NULL) return 1;
    FILE *f = fopen("news.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    // your code here
    printf("new: %s", fresh);

    // This part prints the file, with line numbers.
    char line[100];
    f = fopen("news.txt", "r");
    for (int i = 1; fgets(line, sizeof line, f); i++) printf("%d %s", i, line);
    fclose(f);
    return 0;
}
`,
      idiom: '`fgets` leaves the newline in the text. So the lines go back into the file just as they came.',
    },
    settings: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the name, and puts the rest into settings.txt.
    char name[50];
    if (scanf("%49s ", name) != 1) return 1;
    FILE *f = fopen("settings.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    char value[100] = "not set";
    // your code here
    printf("%s\n", value);
    return 0;
}
`,
      idiom: '`line + strlen(name)` is the same text, seen from further on. Nothing is copied for it.',
    },
    unpaid: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

// This part puts the words of one input line into a file, one on each line.
void save(const char *path) {
    FILE *f = fopen(path, "w");
    for (int ch = getchar(); ch != EOF && ch != '\n'; ch = getchar()) fputc(ch == ' ' ? '\n' : ch, f);
    fputc('\n', f);
    fclose(f);
}

int main(void) {
    save("class.txt");
    save("paid.txt");

    // your code here
    return 0;
}
`,
      idiom: '`fscanf` with `%19s` skips the line ends by itself. With `fgets` you would have to cut them off.',
    },
    chat: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part puts the input into chat.txt.
    FILE *f = fopen("chat.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    char best[50] = "nobody";
    int most = 0;
    // your code here
    printf("%s %d\n", best, most);
    return 0;
}
`,
      idiom: 'A file can be larger than the memory. Line by line, this program needs room for one line only.',
    },
  },
}
export default pack
