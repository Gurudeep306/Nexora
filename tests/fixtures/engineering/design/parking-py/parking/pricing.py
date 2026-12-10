from typing import Protocol

from .vehicle import Vehicle


class PricingPolicy(Protocol):
    def price(self, vehicle: Vehicle, minutes: int) -> int: ...


class HourlyPricing:
    def __init__(self, rate: int):
        self._rate = rate

    def price(self, vehicle: Vehicle, minutes: int) -> int:
        return -(-minutes // 60) * self._rate
