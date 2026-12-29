/* The panel of this course joins those of the network and computer figures; loaded only with a figure of Operating Systems. */
import '../../computer/panels/register.ts'
import { addPanels } from '../../network/panels/index.ts'
import { layout as places, problems as placesProblems } from './places.ts'

addPanels({ places }, { places: placesProblems })
