from dataclasses import dataclass

from .slot import Slot


@dataclass
class Ticket:
    plate: str
    slot: Slot
    start: int
