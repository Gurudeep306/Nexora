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
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        // indices, ordered by value (largest first)
        PriorityQueue<Integer> h = new PriorityQueue<>((x, y) -> Long.compare(a[y], a[x]));
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            h.add(i);
            if (i >= k - 1) {
                while (h.peek() <= i - k) h.poll();       // the top left the window: drop it now
                if (sb.length() > 0) sb.append(' ');
                sb.append(a[h.peek()]);
            }
        }
        System.out.println(sb);
    }
}
