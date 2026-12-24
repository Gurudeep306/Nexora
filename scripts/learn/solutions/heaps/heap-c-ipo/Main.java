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
        long w = nextLong();
        long[][] proj = new long[n][2];                  // {capital needed, profit}
        for (int i = 0; i < n; i++) proj[i][1] = nextLong();
        for (int i = 0; i < n; i++) proj[i][0] = nextLong();
        Arrays.sort(proj, (x, y) -> Long.compare(x[0], y[0]));
        PriorityQueue<Long> h = new PriorityQueue<>(Collections.reverseOrder());   // affordable profits
        for (int j = 0, t = 0; t < k; t++) {
            while (j < n && proj[j][0] <= w) h.add(proj[j++][1]);
            if (h.isEmpty()) break;                      // nothing affordable is left
            w += h.poll();
        }
        System.out.println(w);
    }
}
