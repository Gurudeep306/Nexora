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
        int size = 1;
        while (size < n) size *= 2;
        long[] t = new long[2 * size];                // leaves at size .. size + n - 1
        for (int i = 0; i < n; i++) t[size + i] = nextLong();
        for (int v = size - 1; v > 0; v--) t[v] = t[2 * v] + t[2 * v + 1];
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            if (nextInt() == 1) {
                int v = size + nextInt() - 1;
                t[v] = nextLong();
                for (v /= 2; v > 0; v /= 2) t[v] = t[2 * v] + t[2 * v + 1];
            } else {
                long need = nextLong();
                if (t[1] < need) { out.append("-1\n"); continue; }
                int v = 1;
                while (v < size) {
                    if (t[2 * v] >= need) v = 2 * v;                   // the answer is on the left
                    else { need -= t[2 * v]; v = 2 * v + 1; }          // take the left half, go right
                }
                out.append(v - size + 1).append('\n');
            }
        }
        System.out.print(out);
    }
}
