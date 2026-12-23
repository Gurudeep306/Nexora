import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        long[] vals = a.clone();
        Arrays.sort(vals);
        int m = 0;
        for (int i = 0; i < n; i++) if (i == 0 || vals[i] != vals[i - 1]) vals[m++] = vals[i];
        int[] fen = new int[m + 1];  // Fenwick tree over ranks 1..m
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            int lo = 0, hi = m;
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (vals[mid] < a[i]) lo = mid + 1; else hi = mid; }
            int r = lo + 1, c = 0;
            for (int j = r - 1; j > 0; j -= j & -j) c += fen[j];  // marks strictly below rank r
            for (int j = r; j <= m; j += j & -j) fen[j]++;
            if (i > 0) sb.append(' ');
            sb.append(c);
        }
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
