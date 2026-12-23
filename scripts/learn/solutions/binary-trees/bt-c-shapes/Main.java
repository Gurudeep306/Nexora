import java.io.*;
import java.util.*;

public class Main {
    // node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
    static int n;
    static long[] val;
    static int[] L, R;

    static int height(int x) { return x == 0 ? 0 : 1 + Math.max(height(L[x]), height(R[x])); }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        val = new long[n + 1];
        L = new int[n + 1];
        R = new int[n + 1];
        for (int i = 1; i <= n; i++) { val[i] = nextLong(); L[i] = nextInt(); R[i] = nextInt(); }
        boolean full = true;
        for (int i = 1; i <= n; i++)
            if ((L[i] == 0) != (R[i] == 0)) full = false;

        boolean complete = true, gap = false;
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.add(1);
        while (!q.isEmpty()) {
            int x = q.poll();
            for (int c : new int[]{L[x], R[x]}) {
                if (c == 0) gap = true;
                else {
                    if (gap) complete = false;   // a node after an empty slot
                    q.add(c);
                }
            }
        }

        int h = height(1);
        boolean perfect = h < 60 && (long) n == (1L << h) - 1;
        System.out.println((full ? "YES" : "NO") + "\n" + (complete ? "YES" : "NO") + "\n" + (perfect ? "YES" : "NO"));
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
