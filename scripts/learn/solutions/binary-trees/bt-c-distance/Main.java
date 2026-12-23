import java.io.*;
import java.util.*;

public class Main {
    // node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
    static int n;
    static long[] val;
    static int[] L, R;

    static long P, Q;

    // returns the LCA's node if both p and q are below x, else whichever of them is below x, else 0
    static int lca(int x) {
        if (x == 0) return 0;
        if (val[x] == P || val[x] == Q) return x;
        int a = lca(L[x]), b = lca(R[x]);
        if (a != 0 && b != 0) return x;
        return a != 0 ? a : b;
    }

    static int[] dep;
    static void depths(int x, int d) {
        if (x == 0) return;
        dep[x] = d;
        depths(L[x], d + 1);
        depths(R[x], d + 1);
    }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        val = new long[n + 1];
        L = new int[n + 1];
        R = new int[n + 1];
        for (int i = 1; i <= n; i++) { val[i] = nextLong(); L[i] = nextInt(); R[i] = nextInt(); }
        P = nextLong();
        Q = nextLong();
        dep = new int[n + 1];
        depths(1, 0);
        int a = 0, b = 0;
        for (int i = 1; i <= n; i++) {
            if (val[i] == P) a = i;
            if (val[i] == Q) b = i;
        }
        System.out.println(dep[a] + dep[b] - 2 * dep[lca(1)]);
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
