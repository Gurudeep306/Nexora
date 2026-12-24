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
        int n = nextInt();
        long p = nextLong();
        PriorityQueue<Long> lo = new PriorityQueue<>(Collections.reverseOrder());   // the r smallest
        PriorityQueue<Long> hi = new PriorityQueue<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) {
            long x = nextLong();
            if (!lo.isEmpty() && x < lo.peek()) { lo.add(x); hi.add(lo.poll()); }
            else hi.add(x);
            long r = (p * i + 99) / 100;
            while (lo.size() < r) lo.add(hi.poll());
            if (i > 1) sb.append(' ');
            sb.append(lo.peek());
        }
        System.out.println(sb);
    }
}
