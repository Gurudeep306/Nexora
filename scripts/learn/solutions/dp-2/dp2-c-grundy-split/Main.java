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
        int k = ni();
        int[] piles = new int[k];
        int N = 0;
        for (int i = 0; i < k; i++) { piles[i] = ni(); N = Math.max(N, piles[i]); }
        int[] g = new int[N + 1];
        for (int x = 3; x <= N; x++) {
            boolean[] seen = new boolean[2 * N + 2];
            for (int a = 1; a < x - a; a++) seen[g[a] ^ g[x - a]] = true;   // split into a and x − a
            int v = 0;
            while (seen[v]) v++;                                           // mex
            g[x] = v;
        }
        int total = 0;
        for (int p : piles) total ^= g[p];
        System.out.println(total != 0 ? "First" : "Second");
    }
}
