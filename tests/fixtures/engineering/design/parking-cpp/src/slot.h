#pragma once
#include "vehicle.h"

struct Slot {
    int id;
    Size size;
    const Vehicle* holds = nullptr;

    bool fits(const Vehicle& vehicle) const { return holds == nullptr && size == vehicle.size(); }
};

struct Ticket {
    std::string plate;
    Slot* slot;
    int start;
};
