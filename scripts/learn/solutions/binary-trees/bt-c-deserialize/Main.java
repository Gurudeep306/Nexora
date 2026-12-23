import java.io.*;
import java.util.*;

public class Main {
    static String[] tok;
    static int p = 0, cnt = 0;
    static long[] val;
    static int[] L, R;

    static int readNode() {
        String t = tok[p++];
        if (t.equals("#")) return 0;
        int x = ++cnt;
        val[x] = Long.parseLong(t);
        L[x] = readNode();
        R[x] = readNode();
        return x;
    }

    public static void main(String[] args) throws IOException {
        int m = nextInt();
        tok = new String[m];
        for (int i = 0; i < m; i++) tok[i] = next();
        val = new long[m + 1];
        L = new int[m + 1];
        R = new int[m + 1];
        readNode();
        StringBuilder sb = new StringBuilder();
        int[] cur = new int[m + 1], nxt = new int[m + 1];
        int curLen = 1;
        cur[0] = 1;
        while (curLen > 0) {
            int nxtLen = 0;
            for (int i = 0; i < curLen; i++) {
                int x = cur[i];
                sb.append(val[x]).append(i + 1 < curLen ? ' ' : '\n');
                if (L[x] != 0) nxt[nxtLen++] = L[x];
                if (R[x] != 0) nxt[nxtLen++] = R[x];
            }
            int[] t = cur; cur = nxt; nxt = t;
            curLen = nxtLen;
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
