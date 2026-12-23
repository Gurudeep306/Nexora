import java.io.*;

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
        String s = ns();
        int k = ni();
        int n = s.length();
        int[][] cost = new int[n][n];
        for (int len = 2; len <= n; len++)
            for (int i = 0; i + len - 1 < n; i++) {
                int j = i + len - 1;
                cost[i][j] = (len > 2 ? cost[i + 1][j - 1] : 0) + (s.charAt(i) != s.charAt(j) ? 1 : 0);
            }
        final int INF = 1_000_000_000;
        int[] best = new int[n + 1];
        java.util.Arrays.fill(best, INF);
        best[0] = 0;
        for (int p = 1; p <= k; p++) {
            int[] nb = new int[n + 1];
            java.util.Arrays.fill(nb, INF);
            for (int j = p; j <= n; j++)
                for (int i = p - 1; i < j; i++)                // last piece s[i..j-1]
                    if (best[i] < INF) nb[j] = Math.min(nb[j], best[i] + cost[i][j - 1]);
            best = nb;
        }
        System.out.println(best[n]);
    }
}
