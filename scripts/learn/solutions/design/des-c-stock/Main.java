import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        HashMap<Long, Long> price = new HashMap<>();
        long latest = 0;
        PriorityQueue<long[]> hi = new PriorityQueue<>((a, b) -> Long.compare(b[0], a[0]));   // {price, time}
        PriorityQueue<long[]> lo = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            if (op.equals("update")) {
                long time = Long.parseLong(t[p++]), x = Long.parseLong(t[p++]);
                price.put(time, x); latest = Math.max(latest, time);
                hi.add(new long[]{x, time}); lo.add(new long[]{x, time});
            } else if (op.equals("current")) {
                sb.append(price.get(latest)).append('\n');
            } else {
                PriorityQueue<long[]> h = op.equals("max") ? hi : lo;
                while (price.get(h.peek()[1]) != h.peek()[0]) h.poll();   // stale: drop it
                sb.append(h.peek()[0]).append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
