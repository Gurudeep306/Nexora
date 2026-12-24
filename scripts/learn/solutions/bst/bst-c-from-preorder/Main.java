import java.io.*;
import java.util.*;

public class Main {
    static int n, i = 0, k = 0;
    static long[] a, out;

    static void build(long low, long high) {
        if (i == n || a[i] <= low || a[i] >= high) return;
        long key = a[i++];
        build(low, key);
        build(key, high);
        out[k++] = key;
    }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        a = new long[n];
        out = new long[n];
        for (int j = 0; j < n; j++) a[j] = nextLong();
        build(Long.MIN_VALUE, Long.MAX_VALUE);
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < n; j++) sb.append(out[j]).append(j + 1 == n ? '\n' : ' ');
        System.out.print(sb);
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
