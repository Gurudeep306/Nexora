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
        PriorityQueue<Long> h = new PriorityQueue<>(Collections.reverseOrder());   // max-heap
        for (int i = 0; i < n; i++) h.add(nextLong());
        while (h.size() > 1) {
            long y = h.poll(), x = h.poll();
            if (y != x) h.add(y - x);
        }
        System.out.println(h.isEmpty() ? 0 : h.peek());
    }
}
