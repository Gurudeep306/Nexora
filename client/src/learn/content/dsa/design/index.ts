import { assembleTopic } from '../../assemble'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'
import { algorithms4 } from './algorithms4'
import { iterators, lfuCache, lruCache, thinkingInApis } from './pages1'
import { chapterTest, cheatsheet, feedsLeaderboards, hashMap, rateLimiters } from './pages2'
import { codeQuestions } from './problems'
import { questions1 } from './questions1'
import { questions2 } from './questions2'
import { questions3 } from './questions3'
import { scenes } from './scenes'
import { stories } from './stories'

export default assembleTopic({
  id: 'design',
  title: 'Design problems',
  blurb: 'Thinking in APIs: LRU and LFU caches, iterators, a hash map from scratch, rate limiters, time-based stores, feeds and leaderboards.',
  pages: [thinkingInApis, lruCache, lfuCache, iterators, hashMap, rateLimiters, feedsLeaderboards, cheatsheet, chapterTest],
  questions: [...questions1, ...questions2, ...questions3],
  codeQuestions,
  algorithms: [...stories, ...scenes, ...algorithms1, ...algorithms2, ...algorithms3, ...algorithms4],
})
