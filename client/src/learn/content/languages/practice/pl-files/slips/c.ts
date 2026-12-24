import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  'on-top': {
    below: swap(s['on-top'], ['    f = fopen("news.txt", "w");\n    fprintf(f, "%s", fresh);', '    f = fopen("news.txt", "w");'], ['    }', '    }\n    fprintf(f, "%s", fresh);']),
    'old-gone': swap(s['on-top'], ['    fprintf(f, "%s", fresh);\n    for (int i = 0; i < n; i++) {\n        fprintf(f, "%s", old[i]);\n    }', '    fprintf(f, "%s", fresh);']),
  },
  settings: {
    'first-one': swap(s.settings, ['            strcpy(value, line + strlen(name));', '            strcpy(value, line + strlen(name));\n            break;']),
    inside: swap(s.settings, ['        if (strncmp(line, name, strlen(name)) == 0) {\n            strcpy(value, line + strlen(name));', '        char *at = strstr(line, name);\n        if (at != NULL) {\n            strcpy(value, at + strlen(name));']),
    'whole-line': swap(s.settings, ['line + strlen(name));', 'line);']),
  },
  unpaid: {
    'turned-round': swap(s.unpaid, ['(!found)', '(found)']),
    'same-line': swap(s.unpaid, ['missing = 0;', 'missing = 0, place = 0;'], ['        bool found = false;\n        for (int i = 0; i < n; i++) {\n            if (strcmp(paid[i], name) == 0) found = true;\n        }', '        bool found = place < n && strcmp(paid[place], name) == 0;\n        place++;']),
    'part-of-name': swap(s.unpaid, ['strcmp(paid[i], name) == 0', 'strstr(paid[i], name) != NULL']),
  },
  chat: {
    'last-lost': swap(s.chat, ['        if (colon != NULL) {', '        if (colon != NULL) {\n            if (count > most) {\n                most = count;\n                strcpy(best, name);\n            }'], ['        count++;\n        if (count > most) {\n            most = count;\n            strcpy(best, name);\n        }', '        count++;']),
    'last-tie': swap(s.chat, ['(count >', '(count >=']),
    'no-restart': swap(s.chat, ['            strcpy(name, line);\n            count = 0;', '            strcpy(name, line);']),
    'any-colon': swap(s.chat, ['strstr(line, ": ");', "strchr(line, ':');"]),
  },
}
export default slips
