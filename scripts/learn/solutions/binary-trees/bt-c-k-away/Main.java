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
        long target = nextLong();
        long K = nextLong();
        int[] par = new int[n + 1], dist = new int[n + 1], q = new int[n];
        Arrays.fill(dist, -1);
        for (int i = 1; i <= n; i++) {
            if (L[i] != 0) par[L[i]] = i;
            if (R[i] != 0) par[R[i]] = i;
        }
        int src = 1;
        for (int i = 1; i <= n; i++) if (val[i] == target) src = i;
        int head = 0, tail = 0;
        dist[src] = 0;
        q[tail++] = src;
        while (head < tail) {
            int x = q[head++];
            int[] nb = {L[x], R[x], par[x]};
            for (int y : nb)
                if (y != 0 && dist[y] < 0) { dist[y] = dist[x] + 1; q[tail++] = y; }
        }
        ArrayList<Long> res = new ArrayList<>();
        for (int i = 1; i <= n; i++) if (dist[i] == K) res.add(val[i]);
        Collections.sort(res);
        StringBuilder sb = new StringBuilder();
        for (long v : res) sb.append(sb.length() > 0 ? " " : "").append(v);
        System.out.println(res.isEmpty() ? "NONE" : sb.toString());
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
