import java.io.*;
import java.util.*;

public class Main {
    static int cnt = 0;
    static long[] key;
    static int[] L, R, H;

    static int h(int x) { return x < 0 ? 0 : H[x]; }
    static void upd(int x) { H[x] = 1 + Math.max(h(L[x]), h(R[x])); }

    static int rotRight(int y) {
        int x = L[y];
        L[y] = R[x];
        R[x] = y;
        upd(y);
        upd(x);
        return x;
    }

    static int rotLeft(int x) {
        int y = R[x];
        R[x] = L[y];
        L[y] = x;
        upd(x);
        upd(y);
        return y;
    }

    static int insert(int x, long k) {
        if (x < 0) {
            key[cnt] = k;
            L[cnt] = R[cnt] = -1;
            H[cnt] = 1;
            return cnt++;
        }
        if (k < key[x]) L[x] = insert(L[x], k);
        else R[x] = insert(R[x], k);
        upd(x);
        int bal = h(L[x]) - h(R[x]);
        if (bal > 1) {
            if (k > key[L[x]]) L[x] = rotLeft(L[x]);  // left-right: first make it a straight line
            return rotRight(x);
        }
        if (bal < -1) {
            if (k < key[R[x]]) R[x] = rotRight(R[x]);  // right-left
            return rotLeft(x);
        }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        key = new long[n];
        L = new int[n];
        R = new int[n];
        H = new int[n];
        int root = -1;
        for (int i = 0; i < n; i++) root = insert(root, nextLong());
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
        System.out.println(H[root] + "\n" + sb);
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
