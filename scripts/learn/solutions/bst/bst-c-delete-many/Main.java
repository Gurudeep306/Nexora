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

    static int root = 0;

    static void eraseKey(long x) {
        int z = root, pz = -1;
        while (key[z] != x) { pz = z; z = x < key[z] ? L[z] : R[z]; }
        if (L[z] >= 0 && R[z] >= 0) {
            int s = R[z], ps = z;  // successor: right once, then left all the way
            while (L[s] >= 0) { ps = s; s = L[s]; }
            key[z] = key[s];
            if (ps == z) R[z] = R[s]; else L[ps] = R[s];
            return;
        }
        int c = L[z] >= 0 ? L[z] : R[z];
        if (pz < 0) root = c;
        else if (L[pz] == z) L[pz] = c;
        else R[pz] = c;
    }

    static String preorder() {
        if (root < 0) return "EMPTY";
        int[] st = new int[n];
        int top = 0;
        st[top++] = root;
        StringBuilder sb = new StringBuilder();
        while (top > 0) {
            int x = st[--top];
            if (sb.length() > 0) sb.append(' ');
            sb.append(key[x]);
            if (R[x] >= 0) st[top++] = R[x];
            if (L[x] >= 0) st[top++] = L[x];
        }
        return sb.toString();
    }

    static int height() {
        if (root < 0) return 0;
        int[] st = new int[n], dep = new int[n];
        int top = 0, best = 0;
        st[top] = root; dep[top++] = 1;
        while (top > 0) {
            top--;
            int x = st[top], d = dep[top];
            best = Math.max(best, d);
            if (L[x] >= 0) { st[top] = L[x]; dep[top++] = d + 1; }
            if (R[x] >= 0) { st[top] = R[x]; dep[top++] = d + 1; }
        }
        return best;
    }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        key = new long[n];
        for (int i = 0; i < n; i++) key[i] = nextLong();
        build();
        int q = nextInt();
        while (q-- > 0) eraseKey(nextLong());
        System.out.println(height() + "\n" + preorder());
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
