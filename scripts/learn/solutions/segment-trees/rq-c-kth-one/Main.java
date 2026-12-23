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
        String s = next();
        int size = 1;
        while (size < n) size *= 2;
        int[] t = new int[2 * size];                  // number of switches on in each node's range
        for (int i = 0; i < n; i++) t[size + i] = s.charAt(i) - '0';
        for (int v = size - 1; v > 0; v--) t[v] = t[2 * v] + t[2 * v + 1];
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int k = nextInt(), x = nextInt();
            if (k == 1) {
                int v = size + x - 1;
                t[v] ^= 1;
                for (v /= 2; v > 0; v /= 2) t[v] = t[2 * v] + t[2 * v + 1];
            } else if (t[1] < x) out.append("-1\n");
            else {
                int v = 1;
                while (v < size) {
                    if (t[2 * v] >= x) v = 2 * v;                      // the k-th one is on the left
                    else { x -= t[2 * v]; v = 2 * v + 1; }             // skip the left's ones
                }
                out.append(v - size + 1).append('\n');
            }
        }
        System.out.print(out);
    }
}
