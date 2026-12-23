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
    static int n, k;
    static long best;
    static long[] t, load;

    static void go(int i) {
        if (i == n) { long m = 0; for (long x : load) m = Math.max(m, x); best = m; return; }
        for (int j = 0; j < k; j++) {
            if (load[j] + t[i] >= best) continue; // bound: cannot beat the best so far
            boolean seen = false;                 // equal loads are interchangeable
            for (int q = 0; q < j; q++) if (load[q] == load[j]) { seen = true; break; }
            if (seen) continue;
            load[j] += t[i];
            go(i + 1);
            load[j] -= t[i];
        }
    }

    public static void main(String[] args) throws IOException {
        n = ni(); k = ni();
        t = new long[n];
        for (int i = 0; i < n; i++) { t[i] = nl(); best += t[i]; }   // one worker doing everything
        Arrays.sort(t);
        for (int l = 0, r = n - 1; l < r; l++, r--) { long x = t[l]; t[l] = t[r]; t[r] = x; }   // biggest first
        load = new long[k];
        best++;                                   // so the all-in-one plan is still found
        go(0);
        System.out.println(best);
    }
}
