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
        PriorityQueue<Long> lo = new PriorityQueue<>(Collections.reverseOrder());   // the smaller half
        PriorityQueue<Long> hi = new PriorityQueue<>();                             // the larger half
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            long x = nextLong();
            if (lo.isEmpty() || x <= lo.peek()) lo.add(x); else hi.add(x);
            if (lo.size() > hi.size() + 1) hi.add(lo.poll());
            else if (hi.size() > lo.size()) lo.add(hi.poll());
            if (lo.size() > hi.size()) sb.append(lo.peek());
            else {
                long s = lo.peek() + hi.peek();
                sb.append(s / 2);
                if (s % 2 == 1) sb.append(".5");
            }
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
