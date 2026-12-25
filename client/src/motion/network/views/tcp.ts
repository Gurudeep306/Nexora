/* The figures of chapter 10, TCP and UDP (docs/ui/network-figures.md). */
import type { Views } from '../../compiler/view.ts'
import { acts } from '../transport/download.ts'
import { count, dump, hole, mssView, pieces } from '../transport/bytes.ts'
import { calls, choose, peer, queue, sockets, sum, swap, udp } from '../transport/doors.ts'
import { bitsFor, firstNumber, lap, pipe, reader, scale, silly, tiny, usable } from '../transport/flow.ts'
import { claims, holes, karn, repair, timer } from '../transport/loss.ts'
import { oldSyn, talkView, twoMsl } from '../transport/talks.ts'

export const views: Views = { talk: talkView, 'old-syn': oldSyn, 'two-msl': twoMsl, pieces, mss: mssView, count, hole, dump, sockets, swap, udp, sum, choose, calls, queue, peer, repair, claims, timer, karn, holes, usable, reader, pipe, scale, tiny, silly, lap, 'bits-for': bitsFor, 'first-number': firstNumber, ...acts }
