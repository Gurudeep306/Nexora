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
    static long[][] W = new long[19][172];   // W[t][s]: strings of t free digits with digit sum s

    static long upto(long N, int S) {        // numbers in [0, N] with digit sum S
        if (N < 0) return 0;
        String D = Long.toString(N);
        int L = D.length(), used = 0;
        long tot = 0;
        for (int i = 0; i < L; i++) {
            int dig = D.charAt(i) - '0', tail = L - 1 - i;
            for (int d = 0; d < dig; d++) {   // a smaller digit here frees the tail
                int need = S - used - d;
                if (need >= 0 && need <= 9 * tail) tot += W[tail][need];
            }
            used += dig;
            if (used > S) return tot;
        }
        return tot + (used == S ? 1 : 0);     // N itself
    }

    public static void main(String[] args) throws IOException {
        W[0][0] = 1;
        for (int t = 1; t < 19; t++)
            for (int s = 0; s <= 171; s++)
                for (int d = 0; d <= 9 && d <= s; d++) W[t][s] += W[t - 1][s - d];
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long a = nl(), b = nl();
            int S = ni();
            sb.append(upto(b, S) - upto(a - 1, S)).append('\n');
        }
        System.out.print(sb);
    }
}
