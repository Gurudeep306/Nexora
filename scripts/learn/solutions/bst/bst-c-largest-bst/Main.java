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
        // a children-first order: reversed (node, right, left) preorder
        int[] ord = new int[n], st = new int[n + 1];
        int top = 0, k = 0;
        st[top++] = 1;
        while (top > 0) {
            int x = st[--top];
            ord[k++] = x;
            if (L[x] != 0) st[top++] = L[x];
            if (R[x] != 0) st[top++] = R[x];
        }
        boolean[] ok = new boolean[n + 1];
        int[] sz = new int[n + 1];
        long[] mn = new long[n + 1], mx = new long[n + 1];
        int best = 0;
        for (int i = n - 1; i >= 0; i--) {
            int x = ord[i], l = L[x], r = R[x];
            ok[x] = (l == 0 || (ok[l] && mx[l] < val[x])) && (r == 0 || (ok[r] && mn[r] > val[x]));
            sz[x] = 1 + (l != 0 ? sz[l] : 0) + (r != 0 ? sz[r] : 0);
            mn[x] = l != 0 ? Math.min(mn[l], val[x]) : val[x];
            mx[x] = r != 0 ? Math.max(mx[r], val[x]) : val[x];
            if (ok[x]) best = Math.max(best, sz[x]);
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
