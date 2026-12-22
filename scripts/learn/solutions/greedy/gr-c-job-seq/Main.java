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
    static int[] par;
    static int findFree(int h) {                // latest free hour ≤ h (0 = none)
        while (par[h] != h) { par[h] = par[par[h]]; h = par[h]; }
        return h;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[][] job = new long[n][2];          // {deadline, profit}
        for (int i = 0; i < n; i++) { job[i][0] = nl(); job[i][1] = nl(); }
        Arrays.sort(job, (x, y) -> Long.compare(y[1], x[1]));   // richest first
        par = new int[n + 1];
        for (int i = 0; i <= n; i++) par[i] = i;
        long total = 0;
        for (long[] j : job) {
            int h = findFree((int) Math.min(j[0], n));
            if (h > 0) { total += j[1]; par[h] = h - 1; }   // hour h is now used
        }
        System.out.println(total);
    }
}
