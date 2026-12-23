import java.io.*;
import java.util.*;

public class Main {
    // node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
    static int n;
    static long[] val;
    static int[] L, R;

    public static void main(String[] args) throws IOException {
        n = nextInt();
        val = new long[n + 1];
        L = new int[n + 1];
        R = new int[n + 1];
        for (int i = 1; i <= n; i++) { val[i] = nextLong(); L[i] = nextInt(); R[i] = nextInt(); }
        long[][] items = new long[n][];
        int[] qx = new int[n], qc = new int[n], qr = new int[n];
        int head = 0, tail = 0;
        qx[tail] = 1; qc[tail] = 0; qr[tail++] = 0;
        while (head < tail) {
            int x = qx[head], c = qc[head], r = qr[head];
            items[head++] = new long[]{c, r, val[x]};
            if (L[x] != 0) { qx[tail] = L[x]; qc[tail] = c - 1; qr[tail++] = r + 1; }
            if (R[x] != 0) { qx[tail] = R[x]; qc[tail] = c + 1; qr[tail++] = r + 1; }
        }
        Arrays.sort(items, (a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : a[1] != b[1] ? Long.compare(a[1], b[1]) : Long.compare(a[2], b[2]));
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            boolean newLine = i + 1 == n || items[i + 1][0] != items[i][0];
            sb.append(items[i][2]).append(newLine ? '\n' : ' ');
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
