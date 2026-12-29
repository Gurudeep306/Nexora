/* The panels of this course join those of the network and computer figures; loaded only with a figure of Operating Systems. */
import '../../computer/panels/register.ts'
import { addPanels } from '../../network/panels/index.ts'
import { layout as blocks, problems as blocksProblems } from './blocks.ts'
import { layout as chain, problems as chainProblems } from './chain.ts'
import { layout as family, problems as familyProblems } from './family.ts'
import { layout as frames, problems as framesProblems } from './frames.ts'
import { layout as grants, problems as grantsProblems } from './grants.ts'
import { layout as graph, problems as graphProblems } from './graph.ts'
import { layout as picks } from './picks.ts'
import { layout as places, problems as placesProblems } from './places.ts'
import { layout as round } from './round.ts'
import { layout as shared, problems as sharedProblems } from './shared.ts'
import { layout as strips, problems as stripsProblems } from './strips.ts'
import { layout as threads, problems as threadsProblems } from './threads.ts'
import { layout as whole, problems as wholeProblems } from './whole.ts'

addPanels({ blocks, chain, family, frames, places, threads, shared, picks, round, graph, strips, grants, whole }, { blocks: blocksProblems, chain: chainProblems, family: familyProblems, frames: framesProblems, graph: graphProblems, grants: grantsProblems, places: placesProblems, threads: threadsProblems, shared: sharedProblems, strips: stripsProblems, whole: wholeProblems })
