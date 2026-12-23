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
    static long upto(long N, int k) {    // numbers in [0, N] with digit sum divisible by k
        if (N < 0) return 0;
        String D = Long.toString(N);
        int L = D.length();
        long[][] fr = new long[L][k];    // fr[t][r]: t free digits with sum ≡ r
        fr[0][0] = 1;
        for (int t = 1; t < L; t++)
            for (int r = 0; r < k; r++)
                if (fr[t - 1][r] != 0)
                    for (int d = 0; d < 10; d++) fr[t][(r + d) % k] += fr[t - 1][r];
        long tot = 0;
        int used = 0;
        for (int i = 0; i < L; i++) {
            int dig = D.charAt(i) - '0', tail = L - 1 - i;
            for (int d = 0; d < dig; d++) tot += fr[tail][Math.floorMod(-(used + d), k)];
            used += dig;
        }
        return tot + (used % k == 0 ? 1 : 0);   // N itself
    }

    public static void main(String[] args) throws IOException {
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long a = nl(), b = nl();
            int k = ni();
            sb.append(upto(b, k) - upto(a - 1, k)).append('\n');
        }
        System.out.print(sb);
    }
}
