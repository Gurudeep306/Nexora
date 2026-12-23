import java.io.*;
import java.util.*;

public class Main {
    // node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
    static int n;
    static long[] val;
    static int[] L, R;

    public static void main(String[] args) throws IOException {
        n = nextInt();
        val = new long[n + 1];
        L = new int[n + 1];
        R = new int[n + 1];
        for (int i = 1; i <= n; i++) { val[i] = nextLong(); L[i] = nextInt(); R[i] = nextInt(); }
        int[] cur = new int[n], nxt = new int[n];
        long[] cs = new long[n], ns = new long[n];
        int curLen = 1;
        cur[0] = 1;
        cs[0] = 0;
        long best = 0;
        while (curLen > 0) {
            long first = cs[0];
            best = Math.max(best, cs[curLen - 1] - first + 1);
            int nxtLen = 0;
            for (int i = 0; i < curLen; i++) {
                int x = cur[i];
                long s = cs[i] - first;
                if (L[x] != 0) { nxt[nxtLen] = L[x]; ns[nxtLen++] = 2 * s; }
                if (R[x] != 0) { nxt[nxtLen] = R[x]; ns[nxtLen++] = 2 * s + 1; }
            }
            int[] t = cur; cur = nxt; nxt = t;
            long[] u = cs; cs = ns; ns = u;
            curLen = nxtLen;
        }
        System.out.println(best);
    }

    // ---- fast input ----
    static final InputStream IS = System.in;
    static final byte[] BUF = new byte[1 << 16];
    static int bufLen = 0, bufPtr = 0;

    static int readByte() throws IOException {
        if (bufPtr == bufLen) {
            bufLen = IS.read(BUF, 0, BUF.length);
            bufPtr = 0;
            if (bufLen <= 0) return -1;
        }
        return BUF[bufPtr++];
    }

    static String next() throws IOException {
        int c = readByte();
        while (c != -1 && c <= ' ') c = readByte();
        StringBuilder sb = new StringBuilder();
        while (c > ' ') { sb.append((char) c); c = readByte(); }
        return sb.toString();
    }

    static long nextLong() throws IOException {
        int c = readByte();
        while (c <= ' ') c = readByte();
        boolean neg = c == '-';
        if (neg) c = readByte();
        long x = 0;
        while (c >= '0' && c <= '9') { x = x * 10 + (c - '0'); c = readByte(); }
        return neg ? -x : x;
    }

    static int nextInt() throws IOException { return (int) nextLong(); }
}
