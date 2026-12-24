import { goImports } from '../../gotrack'
import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  media: {
    'no-zero': swap(right.media, ['%d:%02d', '%d:%d']),
    'only-seconds': swap(right.media, ['%s, %d:%02d", s.title, s.seconds/60, s.seconds%60', '%s, %d", s.title, s.seconds']),
  },
  limited: {
    'calls-itself': swap(right.limited, ['l.counter.up()', 'l.up()']),
    'one-more': swap(right.limited, ['l.n < l.max', 'l.n <= l.max']),
  },
  voices: {
    silent: swap(right.voices, ['say(dog{a})', 'say(dog{a}.animal)'], ['say(cat{a})', 'say(cat{a}.animal)']),
    'kind-named': swap(right.voices, ['animal{name}\n', 'animal{kind}\n']),
  },
  layers: {
    'inside-out': swap(right.layers, goImports(['strings'], ['slices', 'strings']), ['	var s speaker = word(w)\n', '	var s speaker = word(w)\n	names := []string{}\n'], ['			break\n		}\n		switch name {', '			break\n		}\n		names = append(names, name)\n	}\n	slices.Reverse(names)\n	for _, name := range names {\n		switch name {']),
    'only-last': swap(right.layers, ['loud{s}', 'loud{word(w)}'], ['twice{s}', 'twice{word(w)}'], ['quote{s}', 'quote{word(w)}']),
  },
}
export default slips
