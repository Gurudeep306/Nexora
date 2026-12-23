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
        int n = ni(), m = ni();
        int[] adj = new int[n];
        for (int e = 0; e < m; e++) {
            int a = ni() - 1, b = ni() - 1;
            adj[a] |= 1 << b; adj[b] |= 1 << a;
        }
        int FULL = 1 << n;
        boolean[] ok = new boolean[FULL];
        ok[0] = true;
        for (int S = 1; S < FULL; S++) {
            int i = Integer.numberOfTrailingZeros(S), rest = S & (S - 1);
            ok[S] = ok[rest] && (adj[i] & rest) == rest;    // i knows everyone else in S
        }
        int[] best = new int[FULL];
        Arrays.fill(best, n + 1);
        best[0] = 0;
        for (int S = 1; S < FULL; S++) {
            int low = S & -S, rest = S ^ low;
            for (int sub = rest;; sub = (sub - 1) & rest) {   // the group of the lowest student
                int g = sub | low;
                if (ok[g] && best[S ^ g] + 1 < best[S]) best[S] = best[S ^ g] + 1;
                if (sub == 0) break;
            }
        }
        System.out.println(best[FULL - 1]);
    }
}
