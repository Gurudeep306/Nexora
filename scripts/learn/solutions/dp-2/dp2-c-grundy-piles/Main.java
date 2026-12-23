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
        int m = ni();
        int[] mv = new int[m];
        for (int i = 0; i < m; i++) mv[i] = ni();
        int k = ni();
        int[] piles = new int[k];
        int N = 0;
        for (int i = 0; i < k; i++) { piles[i] = ni(); N = Math.max(N, piles[i]); }
        int[] g = new int[N + 1];
        for (int x = 1; x <= N; x++) {
            boolean[] seen = new boolean[16];
            for (int s : mv) if (s <= x && g[x - s] < 16) seen[g[x - s]] = true;
            int v = 0;
            while (seen[v]) v++;                           // mex: smallest value no move reaches
            g[x] = v;
        }
        int x = 0;
        for (int p : piles) x ^= g[p];
        System.out.println(x != 0 ? "First" : "Second");
    }
}
