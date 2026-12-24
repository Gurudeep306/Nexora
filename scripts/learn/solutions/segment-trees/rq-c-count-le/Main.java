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
        int[] a = new int[n + 1];
        for (int i = 1; i <= n; i++) a[i] = nextInt();
        long[] pos = new long[n];                     // value * 2^20 + position, sorted
        for (int i = 1; i <= n; i++) pos[i - 1] = (long) a[i] << 20 | i;
        Arrays.sort(pos);
        int[] L = new int[q], R = new int[q], X = new int[q], ans = new int[q];
        long[] order = new long[q];                   // x * 2^20 + query index, sorted
        for (int k = 0; k < q; k++) { L[k] = nextInt(); R[k] = nextInt(); X[k] = nextInt(); order[k] = (long) X[k] << 20 | k; }
        Arrays.sort(order);
        int[] fw = new int[n + 1];
        int p = 0;
        for (long o : order) {
            int k = (int) (o & ((1 << 20) - 1));
            while (p < n && (pos[p] >> 20) <= X[k]) {   // switch on every value <= x
                for (int i = (int) (pos[p] & ((1 << 20) - 1)); i <= n; i += i & -i) fw[i]++;
                p++;
            }
            int s = 0;
            for (int i = R[k]; i > 0; i -= i & -i) s += fw[i];
            for (int i = L[k] - 1; i > 0; i -= i & -i) s -= fw[i];
            ans[k] = s;
        }
        StringBuilder out = new StringBuilder();
        for (int x : ans) out.append(x).append('\n');
        System.out.print(out);
    }
}
