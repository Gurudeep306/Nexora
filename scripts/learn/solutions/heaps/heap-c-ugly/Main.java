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
        long[] ps = new long[k];
        for (int i = 0; i < k; i++) ps[i] = nextLong();
        final long LIM = 1_000_000_000_000_000_000L;
        PriorityQueue<Long> h = new PriorityQueue<>();
        h.add(1L);
        long x = 1;
        for (int t = 0; t < n; t++) {
            x = h.poll();
            while (!h.isEmpty() && h.peek() == x) h.poll();   // the same number can arrive several ways
            for (long p : ps)
                if (x <= LIM / p) h.add(x * p);
        }
        System.out.println(x);
    }
}
