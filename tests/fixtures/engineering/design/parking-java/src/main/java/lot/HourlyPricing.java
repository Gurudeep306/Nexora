package lot;

public class HourlyPricing implements PricingPolicy {
    private final int rate;

    public HourlyPricing(int rate) {
        this.rate = rate;
    }

    @Override
    public int price(Vehicle vehicle, int minutes) {
        return (minutes + 59) / 60 * rate;
    }
}
