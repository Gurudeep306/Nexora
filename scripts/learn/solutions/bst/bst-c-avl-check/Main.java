import java.io.*;
import java.util.*;

public class Main {
    // node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
    static int n;
    static long[] val;
    static int[] L, R;

    static int[] inorderNodes() {
        int[] out = new int[n], st = new int[n + 1];
        int top = 0, k = 0, cur = 1;
        while (cur != 0 || top > 0) {
            while (cur != 0) { st[top++] = cur; cur = L[cur]; }
            cur = st[--top];
            out[k++] = cur;
            cur = R[cur];
        }
        return out;
    }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        val = new long[n + 1];
        L = new int[n + 1];
        R = new int[n + 1];
        for (int i = 1; i <= n; i++) { val[i] = nextLong(); L[i] = nextInt(); R[i] = nextInt(); }
        int[] ino = inorderNodes();
        for (int i = 1; i < n; i++)
            if (val[ino[i - 1]] >= val[ino[i]]) { System.out.println("NO"); return; }
        int[] ord = new int[n], st = new int[n + 1], h = new int[n + 1];
        int top = 0, k = 0;
        st[top++] = 1;
        while (top > 0) {
            int x = st[--top];
            ord[k++] = x;
            if (L[x] != 0) st[top++] = L[x];
            if (R[x] != 0) st[top++] = R[x];
        }
        for (int i = n - 1; i >= 0; i--) {  // children before parents
            int x = ord[i];
            int hl = h[L[x]], hr = h[R[x]];
            if (Math.abs(hl - hr) > 1) { System.out.println("NO"); return; }
            h[x] = 1 + Math.max(hl, hr);
        }
        System.out.println("YES");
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
