import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] st = new long[n];
        int top = 0;
        long low = Long.MIN_VALUE;
        boolean ok = true;
        for (int i = 0; i < n; i++) {
            long x = nextLong();
            if (x < low) ok = false;
            while (top > 0 && st[top - 1] < x) low = st[--top];
            st[top++] = x;
        }
        System.out.println(ok ? "YES" : "NO");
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
