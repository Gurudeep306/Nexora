import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        int k = ni(), x = ni();
        int[] coins = new int[k];
        for (int i = 0; i < k; i++) coins[i] = ni();
        final int INF = Integer.MAX_VALUE;
        int[] best = new int[x + 1];
        Arrays.fill(best, INF);
        best[0] = 0;
        for (int a = 1; a <= x; a++)
            for (int c : coins)
                if (c <= a && best[a - c] != INF)
                    best[a] = Math.min(best[a], best[a - c] + 1);   // c is the last coin
        System.out.println(best[x] == INF ? -1 : best[x]);
    }
}
