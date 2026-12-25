import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  inside: {
    ever: swap(s.inside, ['!inside[i];', 'true;']),
    'gone-for-good': swap(s.inside, ['    bool inside[100] = {false};', '    bool inside[100] = {false};\n    bool gone[100] = {false};'], ['        inside[i] = !inside[i];', '        gone[i] = inside[i] || gone[i];\n        inside[i] = !gone[i];']),
  },
  socks: {
    half: swap(s.socks, ['    char colours[100][20];\n    int count[100] = {0};\n    int size = 0;\n    for (int i = 0; i < n; i++) {\n        int at = find(colours, size, socks[i]);\n        if (at == -1) {\n            at = size;\n            size++;\n            strcpy(colours[at], socks[i]);\n        }\n        count[at]++;\n    }\n    int pairs = 0;\n    for (int i = 0; i < size; i++) {\n        pairs += count[i] / 2;\n    }', '    int pairs = n / 2;']),
    colours: swap(s.socks, ['pairs += count[i] / 2;', 'if (count[i] >= 2) pairs++;']),
  },
  letters: {
    'last-one': swap(s.letters, ['        bool found = false;', '        bool found = false;\n        int last = 0;'], ['                if (!found) {\n                    printf("%c", letter);\n                }\n                found = true;\n                printf(" %s", names[i]);', '                found = true;\n                last = i;'], ['printf("\\n");', 'printf("%c %s\\n", letter, names[last]);']),
    'as-they-came': swap(s.letters, ["    for (char letter = 'a'; letter <= 'z'; letter++) {", '    bool done[128] = {false};\n    for (int k = 0; k < n; k++) {\n        char letter = names[k][0];\n        if (done[(int)letter]) continue;\n        done[(int)letter] = true;']),
  },
  tickets: {
    'top-ticket': swap(s.tickets, ['    int at = 0;\n    while (find(to, n, from[at]) != -1) {\n        at++;\n    }', '    int at = 0;']),
    'one-short': swap(s.tickets, ['    printf("%s\\n", from[at]);\n    while (at != -1) {\n        printf("%s\\n", to[at]);', '    while (at != -1) {\n        printf("%s\\n", from[at]);']),
    pile: swap(s.tickets, ['    int at = 0;\n    while (find(to, n, from[at]) != -1) {\n        at++;\n    }\n    printf("%s\\n", from[at]);\n    while (at != -1) {\n        printf("%s\\n", to[at]);\n        at = find(from, n, to[at]);', '    for (int i = 0; i < n; i++) {\n        printf("%s\\n", from[i]);\n        if (find(from, n, to[i]) == -1) printf("%s\\n", to[i]);']),
  },
}
export default slips
