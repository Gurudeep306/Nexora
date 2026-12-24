import { stories } from './stories'
import { preMilestones } from './algorithms0'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'

export const algorithms = [...stories, preMilestones, ...algorithms1, ...algorithms2, ...algorithms3]
