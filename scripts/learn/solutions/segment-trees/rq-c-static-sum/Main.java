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
        long[] P = new long[n + 1];                  // P[i] = a[1] + ... + a[i]
        for (int i = 1; i <= n; i++) P[i] = P[i - 1] + nextLong();
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int l = nextInt(), r = nextInt();
            out.append(P[r] - P[l - 1]).append('\n');
        }
        System.out.print(out);
    }
}
