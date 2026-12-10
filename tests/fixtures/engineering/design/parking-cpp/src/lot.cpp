#include "lot.h"

ParkingLot::ParkingLot(const PricingPolicy& pricing, int count) : pricing_(pricing) {
    for (int i = 0; i < count; i++) slots_.push_back(Slot{i, i % 3 == 0 ? Size::Large : Size::Small});
}

Ticket* ParkingLot::park(const Vehicle& vehicle, int now) {
    for (Slot& slot : slots_) {
        if (!slot.fits(vehicle)) continue;
        slot.holds = &vehicle;
        open_[vehicle.plate()] = Ticket{vehicle.plate(), &slot, now};
        return &open_[vehicle.plate()];
    }
    return nullptr;
}

int ParkingLot::leave(const std::string& plate, int now) {
    Ticket ticket = open_.at(plate);
    open_.erase(plate);
    int fee = pricing_.price(*ticket.slot->holds, now - ticket.start);
    ticket.slot->holds = nullptr;
    return fee;
}
