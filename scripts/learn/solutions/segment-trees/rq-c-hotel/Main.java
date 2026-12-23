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
        int n = nextInt(), m = nextInt();
        int size = 1;
        while (size < n) size *= 2;
        int[] t = new int[2 * size];                  // maximum free rooms in each node's range
        for (int i = 0; i < n; i++) t[size + i] = nextInt();
        for (int v = size - 1; v > 0; v--) t[v] = Math.max(t[2 * v], t[2 * v + 1]);
        StringBuilder out = new StringBuilder();
        for (int j = 0; j < m; j++) {
            int r = nextInt(), got = 0;
            if (t[1] >= r) {
                int v = 1;
                while (v < size) v = t[2 * v] >= r ? 2 * v : 2 * v + 1;   // leftmost child that fits
                got = v - size + 1;
                t[v] -= r;
                for (v /= 2; v > 0; v /= 2) t[v] = Math.max(t[2 * v], t[2 * v + 1]);
            }
            out.append(got).append(j + 1 < m ? ' ' : '\n');
        }
        System.out.print(out);
    }
}
