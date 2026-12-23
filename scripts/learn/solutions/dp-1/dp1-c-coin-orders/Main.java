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
        final long MOD = 1_000_000_007L;
        int k = ni(), x = ni();
        int[] coins = new int[k];
        for (int i = 0; i < k; i++) coins[i] = ni();
        long[] ways = new long[x + 1];
        ways[0] = 1;
        for (int a = 1; a <= x; a++)                // amounts outside: any coin can be last
            for (int c : coins)
                if (c <= a) ways[a] = (ways[a] + ways[a - c]) % MOD;
        System.out.println(ways[x]);
    }
}
