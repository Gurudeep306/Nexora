import java.io.*;
import java.util.*;

public class Main {
    // build a BST by insertion (node 0 is the root) and return its inorder
    static long[] sortedKeys(long[] key) {
        int n = key.length;
        int[] L = new int[n], R = new int[n];
        Arrays.fill(L, -1);
        Arrays.fill(R, -1);
        for (int i = 1; i < n; i++) {
            int cur = 0;
            while (true) {
                if (key[i] < key[cur]) {
                    if (L[cur] < 0) { L[cur] = i; break; }
                    cur = L[cur];
                } else {
                    if (R[cur] < 0) { R[cur] = i; break; }
                    cur = R[cur];
                }
            }
        }
        long[] out = new long[n];
        int[] st = new int[n];
        int top = 0, k = 0, cur = 0;
        while (cur >= 0 || top > 0) {
            while (cur >= 0) { st[top++] = cur; cur = L[cur]; }
            cur = st[--top];
            out[k++] = key[cur];
            cur = R[cur];
        }
        return out;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        int m = nextInt();
        long[] b = new long[m];
        for (int i = 0; i < m; i++) b[i] = nextLong();
        long[] x = sortedKeys(a), y = sortedKeys(b);
        StringBuilder sb = new StringBuilder();
        int i = 0, j = 0;
        while (i < n || j < m) {
            long v = (j == m || (i < n && x[i] <= y[j])) ? x[i++] : y[j++];
            if (sb.length() > 0) sb.append(' ');
            sb.append(v);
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
