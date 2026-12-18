#pragma once
#include <string>

enum class Size { Small, Large };

class Vehicle {
public:
    virtual ~Vehicle() = default;
    virtual std::string plate() const = 0;
    virtual Size size() const = 0;
};

class Car : public Vehicle {
public:
    explicit Car(std::string plate) : plate_(std::move(plate)) {}
    std::string plate() const override { return plate_; }
    Size size() const override { return Size::Small; }

private:
    std::string plate_;
};

class Truck : public Vehicle {
public:
    explicit Truck(std::string plate) : plate_(std::move(plate)) {}
    std::string plate() const override { return plate_; }
    Size size() const override { return Size::Large; }

private:
    std::string plate_;
};
