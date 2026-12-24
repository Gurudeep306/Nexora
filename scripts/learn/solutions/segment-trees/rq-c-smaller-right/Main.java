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
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = nextInt();
        int[] vals = a.clone();
        Arrays.sort(vals);
        int m = 0;
        for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
        int[] fw = new int[m + 1], ans = new int[n];
        for (int i = n - 1; i >= 0; i--) {
            int r = Arrays.binarySearch(vals, 0, m, a[i]) + 1, s = 0;
            for (int k = r - 1; k > 0; k -= k & -k) s += fw[k];   // values to the right, strictly smaller
            ans[i] = s;
            for (int k = r; k <= m; k += k & -k) fw[k]++;
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(ans[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(out);
    }
}
