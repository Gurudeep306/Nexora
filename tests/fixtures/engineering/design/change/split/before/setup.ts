import { Lot } from './lot.js'
import { Hourly } from './pricing.js'

export function lotFor(truck: boolean): Lot {
  return new Lot(new Hourly(truck ? 40 : 20))
}
