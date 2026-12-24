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
        long[][] iv = new long[n][2];
        for (int i = 0; i < n; i++) { iv[i][0] = nextLong(); iv[i][1] = nextLong(); }
        Arrays.sort(iv, (x, y) -> Long.compare(x[0], y[0]));   // by start time
        PriorityQueue<Long> ends = new PriorityQueue<>();      // busy rooms
        int best = 0;
        for (long[] m : iv) {
            while (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll();   // these rooms are free again
            ends.add(m[1]);
            best = Math.max(best, ends.size());
        }
        System.out.println(best);
    }
}
