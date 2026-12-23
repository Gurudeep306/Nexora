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

    static final int B = 30;                      // bits per number, highest first
    static int[][] nxt = new int[6000062][2];         // node 0 is the root; 0 also means "no child"
    static int size = 1;

    static void insert(long x) {
        int cur = 0;
        for (int b = B - 1; b >= 0; b--) {
            int bit = (int) (x >> b & 1);
            if (nxt[cur][bit] == 0) nxt[cur][bit] = size++;
            cur = nxt[cur][bit];
        }
    }

    static long best(long x) {                      // largest x ^ y over the inserted y
        int cur = 0;
        long r = 0;
        for (int b = B - 1; b >= 0; b--) {
            int want = 1 - (int) (x >> b & 1);      // the opposite bit makes this XOR bit 1
            if (nxt[cur][want] != 0) { cur = nxt[cur][want]; r |= 1L << b; }
            else cur = nxt[cur][1 - want];
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long p = 0, ans = 0;
        insert(0);                                  // the empty prefix P[0]
        for (int i = 0; i < n; i++) {
            p ^= nextLong();                        // P[i + 1]
            ans = Math.max(ans, best(p));           // best subarray ending here
            insert(p);
        }
        System.out.println(ans);
    }
}
