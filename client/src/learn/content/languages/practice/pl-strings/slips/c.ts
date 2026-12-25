import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  station: {
    'with-brackets': swap(s.station, ['        *close = \'\\0\';\n        printf("%s\\n", open + 1);', '        close[1] = \'\\0\';\n        printf("%s\\n", open);']),
    'first-close': swap(s.station, ["    char *close = open == NULL ? NULL : strchr(open, ')');\n    if (close == NULL) {", "    char *close = strchr(s, ')');\n    if (open == NULL || close == NULL || close < open) {"]),
    'to-the-end': swap(s.station, ["    } else {\n        *close = '\\0';", '    } else {']),
  },
  surname: {
    'comma-end': swap(s.surname, ['    bool first = true;\n    for (char *name = strtok(s, ","); name != NULL; name = strtok(NULL, ",")) {\n        if (!first) {\n            printf(", ");\n        }\n        first = false;', '    for (char *name = strtok(s, ","); name != NULL; name = strtok(NULL, ",")) {'], ['        }\n    }', '        }\n        printf(", ");\n    }']),
    glued: swap(s.surname, ['printf("%s %s",', 'printf("%s%s",']),
    lost: swap(s.surname, ['        if (!first) {\n            printf(", ");\n        }\n        first = false;\n        char *space = strchr(name, \' \');\n        if (space == NULL) {\n            printf("%s", name);\n        } else {', '        char *space = strchr(name, \' \');\n        if (space != NULL) {\n            if (!first) printf(", ");\n            first = false;']),
  },
  playlist: {
    'no-zero': swap(s.playlist, ['printf("%d:%02d\\n",', 'printf("%d:%d\\n",']),
    hundred: swap(s.playlist, ['int total', 'int all_minutes = 0, all_seconds'], ['        total += minutes * 60 + seconds;\n    }\n    printf("%d:%02d\\n", total / 60, total % 60);', '        all_minutes += minutes;\n        all_seconds += seconds;\n    }\n    printf("%d:%02d\\n", all_minutes, all_seconds);']),
  },
  lakhs: {
    threes: swap(s.lakhs, ['>= 3 && left % 2 == 1)', '% 3 == 0)']),
    twos: swap(s.lakhs, ['>= 3 && left % 2 == 1)', '% 2 == 0)']),
    front: swap(s.lakhs, ['(i > 0 && left', '(left']),
  },
}
export default slips
