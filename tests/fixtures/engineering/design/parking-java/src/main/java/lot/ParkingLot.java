package lot;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class ParkingLot {
    private final List<Slot> slots = new ArrayList<>();
    private final Map<String, Ticket> open = new HashMap<>();
    private final PricingPolicy pricing;

    public ParkingLot(PricingPolicy pricing, int count) {
        this.pricing = pricing;
        for (int i = 0; i < count; i++) slots.add(new Slot(i, i % 3 == 0 ? Size.LARGE : Size.SMALL));
    }

    public Ticket park(Vehicle vehicle, int now) {
        for (Slot slot : slots) {
            if (!slot.fits(vehicle)) continue;
            slot.holds = vehicle;
            Ticket ticket = new Ticket(vehicle.plate(), slot, now);
            open.put(vehicle.plate(), ticket);
            return ticket;
        }
        return null;
    }

    public int leave(String plate, int now) {
        Ticket ticket = open.remove(plate);
        if (ticket == null) throw new IllegalStateException("no ticket");
        int fee = pricing.price(ticket.slot().holds, now - ticket.start());
        ticket.slot().holds = null;
        return fee;
    }
}
