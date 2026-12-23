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
        int n = nextInt(), m = nextInt(), k = nextInt();
        long[] a = new long[n], b = new long[m];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        for (int j = 0; j < m; j++) b[j] = nextLong();
        // entries {i, j}, ordered by a[i] + b[j]
        PriorityQueue<int[]> h = new PriorityQueue<>((x, y) -> Long.compare(a[x[0]] + b[x[1]], a[y[0]] + b[y[1]]));
        for (int i = 0; i < n; i++) h.add(new int[]{i, 0});   // one front per row
        StringBuilder sb = new StringBuilder();
        for (int t = 0; t < k; t++) {
            int[] e = h.poll();
            if (t > 0) sb.append(' ');
            sb.append(a[e[0]] + b[e[1]]);
            if (e[1] + 1 < m) h.add(new int[]{e[0], e[1] + 1});
        }
        System.out.println(sb);
    }
}
