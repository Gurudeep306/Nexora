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
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        int m = n;
        StringBuilder sb = new StringBuilder();
        for (int t = 0; t < k; t++) {
            if (t > 0) sb.append(' ');
            sb.append(a[0]);
            a[0] = a[--m];                            // the last leaf fills the hole
            int i = 0;
            while (true) {                            // sift down
                int c = 2 * i + 1;
                if (c >= m) break;
                if (c + 1 < m && a[c + 1] < a[c]) c++;
                if (!(a[c] < a[i])) break;
                long tmp = a[i]; a[i] = a[c]; a[c] = tmp;
                i = c;
            }
        }
        sb.append('\n');
        if (m == 0) sb.append("EMPTY");
        for (int i = 0; i < m; i++) {
            if (i > 0) sb.append(' ');
            sb.append(a[i]);
        }
        System.out.println(sb);
    }
}
