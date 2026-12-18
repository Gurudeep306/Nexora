import java.util.ArrayList;
import java.util.List;

public class Customer {
    private final List<Order> orders = new ArrayList<>();

    public Order place() {
        Order o = new Order(this);
        orders.add(o);
        return o;
    }
}
