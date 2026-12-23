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
        final int OFF = 1000;
        long[] seen = new long[2 * OFF + 1];
        boolean[] has = new boolean[2 * OFF + 1];
        int[] qx = new int[n], qc = new int[n];
        int head = 0, tail = 0;
        qx[tail] = 1; qc[tail++] = OFF;
        while (head < tail) {
            int x = qx[head], c = qc[head++];
            if (!has[c]){ seen[c] = val[x]; has[c] = true; }
            if (L[x] != 0) { qx[tail] = L[x]; qc[tail++] = c - 1; }
            if (R[x] != 0) { qx[tail] = R[x]; qc[tail++] = c + 1; }
        }
        StringBuilder sb = new StringBuilder();
        for (int c = 0; c <= 2 * OFF; c++)
            if (has[c]) sb.append(sb.length() > 0 ? " " : "").append(seen[c]);
        System.out.println(sb);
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
