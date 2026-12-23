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
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        StringBuilder sb = new StringBuilder();
        for (long start = 0, w = 1; start < n; start += w, w *= 2) {   // row widths 1, 2, 4, …
            for (long i = start; i < Math.min(n, start + w); i++) {
                if (i > start) sb.append(' ');
                sb.append(a[(int) i]);
            }
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
