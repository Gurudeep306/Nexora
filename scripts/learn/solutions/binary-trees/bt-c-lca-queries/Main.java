import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] L = new int[n + 1], R = new int[n + 1];
        for (int i = 1; i <= n; i++) { L[i] = nextInt(); R[i] = nextInt(); }
        final int LOG = 17;  // 2^17 > 10^5
        int[][] up = new int[LOG][n + 1];
        for (int[] row : up) Arrays.fill(row, 1);
        int[] depth = new int[n + 1], q = new int[n];
        int head = 0, tail = 0;
        q[tail++] = 1;
        while (head < tail) {
            int x = q[head++];
            int[] kids = {L[x], R[x]};
            for (int c : kids)
                if (c != 0) { up[0][c] = x; depth[c] = depth[x] + 1; q[tail++] = c; }
        }
        for (int j = 1; j < LOG; j++)
            for (int x = 1; x <= n; x++) up[j][x] = up[j - 1][up[j - 1][x]];
        int qn = nextInt();
        StringBuilder sb = new StringBuilder();
        while (qn-- > 0) {
            int a = nextInt(), b = nextInt();
            if (depth[a] < depth[b]) { int t = a; a = b; b = t; }
            int diff = depth[a] - depth[b];
            for (int j = 0; diff != 0; j++, diff >>= 1)
                if ((diff & 1) != 0) a = up[j][a];
            if (a != b) {
                for (int j = LOG - 1; j >= 0; j--)
                    if (up[j][a] != up[j][b]) { a = up[j][a]; b = up[j][b]; }
                a = up[0][a];
            }
            sb.append(a).append('\n');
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
