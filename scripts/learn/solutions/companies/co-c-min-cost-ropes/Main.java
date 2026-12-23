import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        PriorityQueue<Long> h = new PriorityQueue<>();            // min-heap
        for (int i = 0; i < n; i++) { in.nextToken(); h.add((long) in.nval); }
        long cost = 0;
        while (h.size() > 1) {
            long a = h.poll(), b = h.poll();                      // the two shortest ropes
            cost += a + b;
            h.add(a + b);
        }
        System.out.println(cost);
    }
}
