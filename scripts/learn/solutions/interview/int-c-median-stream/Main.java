import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        PriorityQueue<Long> lo = new PriorityQueue<>(Collections.reverseOrder());   // lower half: max-heap
        PriorityQueue<Long> hi = new PriorityQueue<>();                             // upper half: min-heap
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            if (lo.isEmpty() || x <= lo.peek()) lo.add(x); else hi.add(x);
            if (lo.size() > hi.size() + 1) hi.add(lo.poll());       // keep |lo| = |hi| or |hi| + 1
            else if (hi.size() > lo.size()) lo.add(hi.poll());
            if (i > 0) sb.append(' ');
            sb.append(lo.peek());                                   // the lower median
        }
        System.out.println(sb);
    }
}
