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
            need[v] |= 1 << u;
        }
        int k = ni();
        int full = (1 << n) - 1;
        int[] dp = new int[1 << n];
        java.util.Arrays.fill(dp, 99);
        dp[0] = 0;
        for (int mask = 0; mask <= full; mask++) {
            if (dp[mask] == 99) continue;
            int avail = 0;
            for (int x = 0; x < n; x++)
                if ((mask >> x & 1) == 0 && (need[x] & mask) == need[x]) avail |= 1 << x;
            if (Integer.bitCount(avail) <= k) { // take everything that is free
                dp[mask | avail] = Math.min(dp[mask | avail], dp[mask] + 1);
                continue;
            }
            for (int sub = avail; sub != 0; sub = (sub - 1) & avail)
                if (Integer.bitCount(sub) == k) dp[mask | sub] = Math.min(dp[mask | sub], dp[mask] + 1);
        }
        System.out.println(dp[full]);
    }
}
