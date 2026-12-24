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
        long[][] eng = new long[n][2];                   // {efficiency, speed}
        for (int i = 0; i < n; i++) eng[i][1] = nextLong();
        for (int i = 0; i < n; i++) eng[i][0] = nextLong();
        Arrays.sort(eng, (x, y) -> Long.compare(y[0], x[0]));   // highest efficiency first
        PriorityQueue<Long> h = new PriorityQueue<>();   // the k fastest so far
        long total = 0, best = 0;
        for (long[] e : eng) {
            h.add(e[1]);
            total += e[1];
            if (h.size() > k) total -= h.poll();
            best = Math.max(best, total * e[0]);         // e[0] is the smallest efficiency so far
        }
        System.out.println(best);
    }
}
