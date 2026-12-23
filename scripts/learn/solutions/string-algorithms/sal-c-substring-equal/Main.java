import java.io.*;

public class Main {
    static final long M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;
    static long[] h1, h2, p1, p2;
    static byte[] buf;
    static int bp = 0;

    static int nextStart() {
        while (buf[bp] <= ' ') bp++;
        return bp;
    }

    static int nextInt() {
        nextStart();
        int x = 0;
        while (bp < buf.length && buf[bp] > ' ') x = x * 10 + (buf[bp++] - '0');
        return x;
    }

    static long get(long[] h, long[] p, long M, int l, int r) {   // s[l..r]
        return ((h[r + 1] - h[l] * p[r - l + 1]) % M + M) % M;
    }

    public static void main(String[] args) throws IOException {
        buf = System.in.readAllBytes();
        int st = nextStart();
        while (bp < buf.length && buf[bp] > ' ') bp++;
        int n = bp - st;
        h1 = new long[n + 1]; h2 = new long[n + 1]; p1 = new long[n + 1]; p2 = new long[n + 1];
        p1[0] = p2[0] = 1;
        for (int i = 0; i < n; i++) {
            int c = buf[st + i];
            h1[i + 1] = (h1[i] * B1 + c) % M1;
            h2[i + 1] = (h2[i] * B2 + c) % M2;
            p1[i + 1] = p1[i] * B1 % M1;
            p2[i + 1] = p2[i] * B2 % M2;
        }
        int q = nextInt();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt(), b = nextInt(), c = nextInt(), d = nextInt();
            boolean ok = b - a == d - c && get(h1, p1, M1, a, b) == get(h1, p1, M1, c, d)
                && get(h2, p2, M2, a, b) == get(h2, p2, M2, c, d);
            sb.append(ok ? "YES\n" : "NO\n");
        }
        System.out.print(sb);
    }
}
