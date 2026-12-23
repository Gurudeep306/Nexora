import java.io.*;
import java.util.*;

public class Main {
    static long[] ino, post;
    static int[] lc, rc;
    static int p;
    static HashMap<Long, Integer> where = new HashMap<>();
    static StringBuilder sb = new StringBuilder();

    static int build(int lo, int hi) {
        if (lo > hi) return -1;
        int m = where.get(post[p--]);
        rc[m] = build(m + 1, hi);
        lc[m] = build(lo, m - 1);
        return m;
    }

    static void preorder(int x) {
        if (x < 0) return;
        sb.append(ino[x]).append(' ');
        preorder(lc[x]);
        preorder(rc[x]);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        ino = new long[n];
        post = new long[n];
        for (int i = 0; i < n; i++) { ino[i] = nextLong(); where.put(ino[i], i); }
        for (int i = 0; i < n; i++) post[i] = nextLong();
        lc = new int[n];
        rc = new int[n];
        p = n - 1;
        preorder(build(0, n - 1));
        System.out.println(sb.toString().trim());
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
