import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        int[] slo = new int[2 * n + 2], shi = new int[2 * n + 2];
        int top = 0;
        slo[top] = 0; shi[top++] = n - 1;
        StringBuilder sb = new StringBuilder();
        while (top > 0) {
            top--;
            int lo = slo[top], hi = shi[top];
            if (lo > hi) continue;
            int m = (lo + hi) / 2;
            if (sb.length() > 0) sb.append(' ');
            sb.append(a[m]);
            slo[top] = m + 1; shi[top++] = hi;  // right pushed first, so the left range comes out first
            slo[top] = lo; shi[top++] = m - 1;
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
