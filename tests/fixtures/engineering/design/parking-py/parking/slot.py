from typing import Optional

from .vehicle import Size, Vehicle


class Slot:
    def __init__(self, id: int, size: Size):
        self.id = id
        self.size = size
        self.holds: Optional[Vehicle] = None

    def fits(self, vehicle: Vehicle) -> bool:
        return self.holds is None and self.size == vehicle.size()
