from typing import Dict, List, Optional

from .pricing import PricingPolicy
from .slot import Slot
from .ticket import Ticket
from .vehicle import Size, Vehicle


class ParkingLot:
    def __init__(self, pricing: PricingPolicy, count: int):
        self._pricing = pricing
        self._slots: List[Slot] = [Slot(i, Size.LARGE if i % 3 == 0 else Size.SMALL) for i in range(count)]
        self._open: Dict[str, Ticket] = {}

    def park(self, vehicle: Vehicle, now: int) -> Optional[Ticket]:
        slot = next((s for s in self._slots if s.fits(vehicle)), None)
        if slot is None:
            return None
        slot.holds = vehicle
        ticket = Ticket(vehicle.plate, slot, now)
        self._open[vehicle.plate] = ticket
        return ticket

    def leave(self, plate: str, now: int) -> int:
        ticket = self._open.pop(plate)
        fee = self._pricing.price(ticket.slot.holds, now - ticket.start)
        ticket.slot.holds = None
        return fee
