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
        StringBuilder sb = new StringBuilder();
        for (int t = 0; t < n; t++) {
            a[t] = nextLong();
            int i = t, s = 0;
            while (i > 0 && a[(i - 1) / 2] > a[i]) {       // sift up
                int p = (i - 1) / 2;
                long tmp = a[i]; a[i] = a[p]; a[p] = tmp;
                i = p;
                s++;
            }
            if (t > 0) sb.append(' ');
            sb.append(s);
        }
        sb.append('\n');
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            sb.append(a[i]);
        }
        System.out.println(sb);
    }
}
