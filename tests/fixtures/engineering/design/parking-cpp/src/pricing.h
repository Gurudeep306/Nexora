#pragma once
#include "vehicle.h"

class PricingPolicy {
public:
    virtual ~PricingPolicy() = default;
    virtual int price(const Vehicle& vehicle, int minutes) const = 0;
};

class HourlyPricing : public PricingPolicy {
public:
    explicit HourlyPricing(int rate) : rate_(rate) {}
    int price(const Vehicle& vehicle, int minutes) const override { return (minutes + 59) / 60 * rate_; }

private:
    int rate_;
};
