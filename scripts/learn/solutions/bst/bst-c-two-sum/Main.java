import java.io.*;
import java.util.*;

public class Main {
    // node i holds key[i]; L[i] and R[i] are its children (-1 = none); node 0 is the root
    static int n;
    static long[] key;
    static int[] L, R;

    // insert the keys in input order: walk down, hang the new node on the free side
    static void build() {
        L = new int[n];
        R = new int[n];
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
    }

    // inorder of the BST: the keys in increasing order
    static long[] inorderKeys() {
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
        n = nextInt();
        key = new long[n];
        for (int i = 0; i < n; i++) key[i] = nextLong();
        build();
        long[] a = inorderKeys();
        int q = nextInt();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long x = nextLong();
            int i = 0, j = n - 1;
            boolean ok = false;
            while (i < j) {
                long s = a[i] + a[j];
                if (s == x) { ok = true; break; }
                if (s < x) i++; else j--;
            }
            sb.append(ok ? "YES\n" : "NO\n");
        }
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
