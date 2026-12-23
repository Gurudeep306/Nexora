import java.io.*;
import java.util.*;

public class Main {
    static long[] key;
    static int[] L, R, P;
    static boolean[] red;
    static int root = -1;

    // rotate left at x: its right child y takes its place
    static void rotLeft(int x) {
        int y = R[x];
        R[x] = L[y];
        if (L[y] >= 0) P[L[y]] = x;
        P[y] = P[x];
        if (P[x] < 0) root = y;
        else if (x == L[P[x]]) L[P[x]] = y;
        else R[P[x]] = y;
        L[y] = x;
        P[x] = y;
    }

    // rotate right at x: its left child y takes its place
    static void rotRight(int x) {
        int y = L[x];
        L[x] = R[y];
        if (R[y] >= 0) P[R[y]] = x;
        P[y] = P[x];
        if (P[x] < 0) root = y;
        else if (x == R[P[x]]) R[P[x]] = y;
        else L[P[x]] = y;
        R[y] = x;
        P[x] = y;
    }

    static void insert(int z) {
        int y = -1, x = root;
        while (x >= 0) { y = x; x = key[z] < key[x] ? L[x] : R[x]; }
        P[z] = y;
        if (y < 0) root = z;
        else if (key[z] < key[y]) L[y] = z;
        else R[y] = z;
        red[z] = true;
        while (P[z] >= 0 && red[P[z]]) {
            int p = P[z], g = P[p];
            if (p == L[g]) {
                int u = R[g];
                if (u >= 0 && red[u]) {           // red uncle: recolour, move up
                    red[p] = red[u] = false;
                    red[g] = true;
                    z = g;
                } else {
                    if (z == R[p]) {              // zig-zag: make it a straight line
                        z = p;
                        rotLeft(z);
                        p = P[z];
                    }
                    red[p] = false;                   // straight line: recolour and rotate
                    red[g] = true;
                    rotRight(g);
                }
            } else {
                int u = L[g];
                if (u >= 0 && red[u]) {
                    red[p] = red[u] = false;
                    red[g] = true;
                    z = g;
                } else {
                    if (z == L[p]) {
                        z = p;
                        rotRight(z);
                        p = P[z];
                    }
                    red[p] = false;
                    red[g] = true;
                    rotLeft(g);
                }
            }
        }
        red[root] = false;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        key = new long[n];
        L = new int[n];
        R = new int[n];
        P = new int[n];
        red = new boolean[n];
        Arrays.fill(L, -1);
        Arrays.fill(R, -1);
        Arrays.fill(P, -1);
        for (int i = 0; i < n; i++) {
            key[i] = nextLong();
            insert(i);
        }
        int[] st = new int[n];
        int top = 0;
        st[top++] = root;
        StringBuilder sb = new StringBuilder();
        while (top > 0) {
            int x = st[--top];
            if (sb.length() > 0) sb.append(' ');
            sb.append(key[x]).append(red[x] ? 'R' : 'B');
            if (R[x] >= 0) st[top++] = R[x];
            if (L[x] >= 0) st[top++] = L[x];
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
