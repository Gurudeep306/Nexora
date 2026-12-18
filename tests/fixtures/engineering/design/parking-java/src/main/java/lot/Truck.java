package lot;

public class Truck implements Vehicle {
    private final String plate;

    public Truck(String plate) {
        this.plate = plate;
    }

    public String plate() {
        return plate;
    }

    public Size size() {
        return Size.LARGE;
    }
}
