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
        // max-heap of {dist², x, y}
        PriorityQueue<long[]> h = new PriorityQueue<>((p, q) -> {
            for (int i = 0; i < 3; i++) if (p[i] != q[i]) return Long.compare(q[i], p[i]);
            return 0;
        });
        for (int i = 0; i < n; i++) {
            long x = nextLong(), y = nextLong();
            h.add(new long[]{x * x + y * y, x, y});
            if (h.size() > k) h.poll();                  // drop the farthest
        }
        ArrayDeque<long[]> best = new ArrayDeque<>();
        while (!h.isEmpty()) best.push(h.poll());        // reversed: closest first
        StringBuilder sb = new StringBuilder();
        for (long[] p : best) sb.append(p[1]).append(' ').append(p[2]).append('\n');
        System.out.print(sb);
    }
}
