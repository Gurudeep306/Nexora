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
        long[][] cs = new long[n][2];                    // {duration, last day}
        for (int i = 0; i < n; i++) { cs[i][0] = nextLong(); cs[i][1] = nextLong(); }
        Arrays.sort(cs, (x, y) -> Long.compare(x[1], y[1]));   // by deadline
        PriorityQueue<Long> taken = new PriorityQueue<>(Collections.reverseOrder());
        long time = 0;
        for (long[] c : cs) {
            taken.add(c[0]);
            time += c[0];
            if (time > c[1]) time -= taken.poll();       // drop the longest
        }
        System.out.println(taken.size());
    }
}
