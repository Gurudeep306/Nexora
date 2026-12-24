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
        int h0 = 0;
        int[] sx = new int[n], sd = new int[n];
        int top = 0;
        sx[top] = 0; sd[top++] = 1;
        while (top > 0) {
            top--;
            int x = sx[top], d = sd[top];
            h0 = Math.max(h0, d);
            if (L[x] >= 0) { sx[top] = L[x]; sd[top++] = d + 1; }
            if (R[x] >= 0) { sx[top] = R[x]; sd[top++] = d + 1; }
        }
        long[] a = inorderKeys();
        // rebuild: middle as root; each range remembers its depth
        int h1 = 0;
        int[] slo = new int[2 * n + 2], shi = new int[2 * n + 2], sdep = new int[2 * n + 2];
        top = 0;
        slo[top] = 0; shi[top] = n - 1; sdep[top++] = 1;
        StringBuilder sb = new StringBuilder();
        while (top > 0) {
            top--;
            int lo = slo[top], hi = shi[top], d = sdep[top];
            if (lo > hi) continue;
            int m = (lo + hi) / 2;
            h1 = Math.max(h1, d);
            if (sb.length() > 0) sb.append(' ');
            sb.append(a[m]);
            slo[top] = m + 1; shi[top] = hi; sdep[top++] = d + 1;
            slo[top] = lo; shi[top] = m - 1; sdep[top++] = d + 1;
        }
        System.out.println(h0 + " " + h1 + "\n" + sb);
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
