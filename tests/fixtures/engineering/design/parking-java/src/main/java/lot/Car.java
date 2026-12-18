package lot;

public class Car implements Vehicle {
    private final String plate;

    public Car(String plate) {
        this.plate = plate;
    }

    public String plate() {
        return plate;
    }

    public Size size() {
        return Size.SMALL;
    }
}
