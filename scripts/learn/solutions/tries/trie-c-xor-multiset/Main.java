import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    static final int B = 30;
    static int[][] nxt = new int[30 * 200002 + 2][2];
    static int[] cnt = new int[30 * 200002 + 2];
    static int size = 1;

    static void change(int x, int d) {              // add d copies of x
        int cur = 0;
        for (int b = B - 1; b >= 0; b--) {
            int bit = x >> b & 1;
            if (nxt[cur][bit] == 0) nxt[cur][bit] = size++;
            cur = nxt[cur][bit];
            cnt[cur] += d;
        }
    }

    static int best(int x) {
        int cur = 0, r = 0;
        for (int b = B - 1; b >= 0; b--) {
            int want = 1 - (x >> b & 1);
            int c = nxt[cur][want];
            if (c != 0 && cnt[c] > 0) { cur = c; r |= 1 << b; }   // a branch counts only if it holds numbers
            else cur = nxt[cur][1 - want];
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        change(0, 1);
        int q = nextInt();
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            String op = next();
            int x = nextInt();
            if (op.equals("+")) change(x, 1);
            else if (op.equals("-")) change(x, -1);
            else out.append(best(x)).append('\n');
        }
        System.out.print(out);
    }
}
