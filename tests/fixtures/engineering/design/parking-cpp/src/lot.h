#pragma once
#include <map>
#include <vector>

#include "pricing.h"
#include "slot.h"

class ParkingLot {
public:
    ParkingLot(const PricingPolicy& pricing, int count);
    Ticket* park(const Vehicle& vehicle, int now);
    int leave(const std::string& plate, int now);

private:
    const PricingPolicy& pricing_;
    std::vector<Slot> slots_;
    std::map<std::string, Ticket> open_;
};
