import { Lot } from './lot.js'
import { Hourly } from './pricing.js'
import { Weekend } from './weekend.js'

export function lotFor(truck: boolean, weekend: boolean): Lot {
  const hourly = new Hourly(truck ? 40 : 20)
  return new Lot(weekend ? new Weekend(hourly) : hourly)
}
