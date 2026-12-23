import java.io.*;
import java.util.*;

public class Main {
    static long[] pre, post;
    static HashMap<Long, Integer> where = new HashMap<>();
    static StringBuilder sb = new StringBuilder();

    static void build(int a, int b, int c) {
        if (a > b) return;
        if (a == b) { sb.append(pre[a]).append(' '); return; }
        int k = where.get(pre[a + 1]) - c + 1;
        build(a + 1, a + k, c);
        sb.append(pre[a]).append(' ');
        build(a + k + 1, b, c + k);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        pre = new long[n];
        post = new long[n];
        for (int i = 0; i < n; i++) pre[i] = nextLong();
        for (int i = 0; i < n; i++) { post[i] = nextLong(); where.put(post[i], i); }
        build(0, n - 1, 0);
        System.out.println(sb.toString().trim());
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
