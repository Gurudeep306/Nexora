#include <string>

class Address {
public:
    std::string city() const { return city_; }
private:
    std::string city_;
};

class Customer {
public:
    Address* address() { return &address_; }
private:
    Address address_;
};

class Order {
public:
    Customer* customer() { return &customer_; }
private:
    Customer customer_;
};

class Shipping {
public:
    std::string label(Order* o) { return o->customer()->address()->city(); }
};
