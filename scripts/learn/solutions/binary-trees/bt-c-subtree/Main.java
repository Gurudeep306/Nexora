import java.io.*;
import java.util.*;

public class Main {
    // node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
    static int n;
    static long[] val;
    static int[] L, R;

    static long[] val2;
    static int[] L2, R2;

    static boolean same(int x, int y) {
        if (x == 0 || y == 0) return x == y;
        if (val[x] != val2[y]) return false;
        return same(L[x], L2[y]) && same(R[x], R2[y]);
    }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        val = new long[n + 1];
        L = new int[n + 1];
        R = new int[n + 1];
        for (int i = 1; i <= n; i++) { val[i] = nextLong(); L[i] = nextInt(); R[i] = nextInt(); }
        int m = nextInt();
        val2 = new long[m + 1];
        L2 = new int[m + 1];
        R2 = new int[m + 1];
        for (int i = 1; i <= m; i++) { val2[i] = nextLong(); L2[i] = nextInt(); R2[i] = nextInt(); }
        boolean found = false;
        for (int x = 1; x <= n && !found; x++)
            if (same(x, 1)) found = true;
        System.out.println(found ? "YES" : "NO");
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
