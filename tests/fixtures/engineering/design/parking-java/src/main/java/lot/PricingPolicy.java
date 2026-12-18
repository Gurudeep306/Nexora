package lot;

public interface PricingPolicy {
    int price(Vehicle vehicle, int minutes);
}
