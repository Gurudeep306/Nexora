import java.io.*;
import java.util.*;

public class Main {
    static String solve() throws IOException {
        int n = nextInt();
        long[] v = new long[n + 1];
        int[] L = new int[n + 1], R = new int[n + 1];
        boolean[] red = new boolean[n + 1];
        for (int i = 1; i <= n; i++) {
            v[i] = nextLong();
            red[i] = next().equals("R");
            L[i] = nextInt();
            R[i] = nextInt();
        }
        if (red[1]) return "NO";
        // inorder must be strictly increasing
        int[] st = new int[n + 1];
        int top = 0, cur = 1;
        boolean have = false;
        long prev = 0;
        while (cur != 0 || top > 0) {
            while (cur != 0) { st[top++] = cur; cur = L[cur]; }
            cur = st[--top];
            if (have && prev >= v[cur]) return "NO";
            prev = v[cur];
            have = true;
            cur = R[cur];
        }
        // children first: reversed (node, right, left) preorder
        int[] ord = new int[n];
        int k = 0;
        top = 0;
        st[top++] = 1;
        while (top > 0) {
            int x = st[--top];
            ord[k++] = x;
            if (L[x] != 0) st[top++] = L[x];
            if (R[x] != 0) st[top++] = R[x];
        }
        int[] bh = new int[n + 1];
        bh[0] = 1;  // a missing child counts as black
        for (int i = n - 1; i >= 0; i--) {
            int x = ord[i];
            if (red[x] && ((L[x] != 0 && red[L[x]]) || (R[x] != 0 && red[R[x]]))) return "NO";
            if (bh[L[x]] != bh[R[x]]) return "NO";
            bh[x] = bh[L[x]] + (red[x] ? 0 : 1);
        }
        return "YES";
    }

    public static void main(String[] args) throws IOException {
        System.out.println(solve());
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
