package lot;

public class Slot {
    final int id;
    final Size size;
    Vehicle holds;

    Slot(int id, Size size) {
        this.id = id;
        this.size = size;
    }

    boolean fits(Vehicle vehicle) {
        return holds == null && size == vehicle.size();
    }
}
