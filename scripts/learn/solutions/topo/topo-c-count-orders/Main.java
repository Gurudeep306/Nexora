import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] need = new int[n];
        for (int i = 0; i < m; i++) {
            int u = ni() - 1, v = ni() - 1;
            need[v] |= 1 << u; // u must be placed before v
        }
        long[] dp = new long[1 << n];
        dp[0] = 1;
        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] == 0) continue;
            for (int x = 0; x < n; x++) {
                if ((mask >> x & 1) == 0 && (need[x] & mask) == need[x]) dp[mask | 1 << x] += dp[mask]; // place x next
            }
        }
        System.out.println(dp[(1 << n) - 1]);
    }
}
