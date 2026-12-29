/* The panels of this course join those of the network figures; loaded only with a computer figure. A new kind: its type in ../picture.ts, a file here, one line below. */
import { addPanels } from '../../network/panels/index.ts'
import { layout as board, problems as boardProblems } from './board.ts'
import { layout as memory, problems as memoryProblems } from './memory.ts'
import { layout as photo, problems as photoProblems } from './photo.ts'
import { layout as pipe, problems as pipeProblems } from './pipe.ts'
import { layout as wave } from './wave.ts'

addPanels({ board, memory, wave, pipe, photo }, { board: boardProblems, memory: memoryProblems, pipe: pipeProblems, photo: photoProblems })
