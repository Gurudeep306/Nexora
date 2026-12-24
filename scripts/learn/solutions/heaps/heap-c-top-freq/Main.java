import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        HashMap<Long, Integer> cnt = new HashMap<>();
        for (int i = 0; i < n; i++) cnt.merge(nextLong(), 1, Integer::sum);
        // entries {count, value}; root = the worst: smaller count, or same count and larger value
        PriorityQueue<long[]> h = new PriorityQueue<>((x, y) -> x[0] != y[0] ? Long.compare(x[0], y[0]) : Long.compare(y[1], x[1]));
        for (Map.Entry<Long, Integer> e : cnt.entrySet()) {
            h.add(new long[]{e.getValue(), e.getKey()});
            if (h.size() > k) h.poll();                  // evict the weakest
        }
        ArrayDeque<long[]> best = new ArrayDeque<>();
        while (!h.isEmpty()) best.push(h.poll());        // reversed: best first
        StringBuilder sb = new StringBuilder();
        for (long[] e : best) sb.append(e[1]).append(' ').append(e[0]).append('\n');
        System.out.print(sb);
    }
}
