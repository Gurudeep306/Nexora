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
        int[] vals = a.clone();                       // coordinate compression
        Arrays.sort(vals);
        int m = 0;
        for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
        int[] fw = new int[m + 1];
        long inv = 0;
        for (int j = 0; j < n; j++) {
            int r = Arrays.binarySearch(vals, 0, m, a[j]) + 1;
            int le = 0;                               // earlier values <= a[j]
            for (int i = r; i > 0; i -= i & -i) le += fw[i];
            inv += j - le;                            // earlier values > a[j]
            for (int i = r; i <= m; i += i & -i) fw[i]++;
        }
        System.out.println(inv);
    }
}
