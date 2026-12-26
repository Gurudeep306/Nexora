/* Stories on a map of people, programs and stores, written wholly in the figure file: ../../network/views/story.ts says how. */
import { stories } from '../../network/views/story.ts'
import type { net } from '../../network/picture.ts'
import { db } from '../picture.ts'

export const views = stories(db as typeof net)
