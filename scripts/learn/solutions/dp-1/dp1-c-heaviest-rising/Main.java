import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n], best = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        long ans = 0;
        for (int i = 0; i < n; i++) {
            best[i] = a[i];                         // heaviest run ending exactly at i
            for (int j = 0; j < i; j++)
                if (a[j] < a[i]) best[i] = Math.max(best[i], best[j] + a[i]);
            ans = Math.max(ans, best[i]);
        }
        System.out.println(ans);
    }
}
