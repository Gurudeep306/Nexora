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
        int n = nextInt(), q = nextInt();
        long[] key = new long[n];
        // entries {key, item}: smallest key first, then smallest item
        PriorityQueue<long[]> h = new PriorityQueue<>((x, y) -> x[0] != y[0] ? Long.compare(x[0], y[0]) : Long.compare(x[1], y[1]));
        for (int i = 0; i < n; i++) {
            key[i] = nextLong();
            h.add(new long[]{key[i], i});
        }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = next();
            if (op.equals("set")) {
                int i = nextInt();
                long v = nextLong();
                key[i] = v;
                h.add(new long[]{v, i});                 // the old entry becomes outdated
            } else {
                while (h.peek()[0] != key[(int) h.peek()[1]]) h.poll();   // skip outdated entries
                sb.append(h.peek()[1]).append(' ').append(h.peek()[0]).append('\n');
            }
        }
        System.out.print(sb);
    }
}
