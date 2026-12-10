from abc import ABC, abstractmethod
from enum import Enum


class Size(Enum):
    SMALL = 1
    LARGE = 2


class Vehicle(ABC):
    def __init__(self, plate: str):
        self.plate = plate

    @abstractmethod
    def size(self) -> Size: ...


class Car(Vehicle):
    def size(self) -> Size:
        return Size.SMALL


class Truck(Vehicle):
    def size(self) -> Size:
        return Size.LARGE
