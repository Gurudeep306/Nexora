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
    static long countDigit(long N, int d) {   // times digit d is written in 1..N
        long tot = 0;
        for (long p = 1; p <= N; ) {
            long high = N / p / 10, cur = N / p % 10, low = N % p;
            if (d == 0) {
                if (high == 0) break;
                high--;                       // a 0 here needs a non-zero digit above
                tot += high * p + (cur > 0 ? p : low + 1);
            } else {
                tot += high * p + (cur > d ? p : cur == d ? low + 1 : 0);
            }
            if (p > N / 10) break;            // the next place would pass N (and overflow)
            p *= 10;
        }
        return tot;
    }

    public static void main(String[] args) throws IOException {
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long N = nl();
            int d = ni();
            sb.append(countDigit(N, d)).append('\n');
        }
        System.out.print(sb);
    }
}
