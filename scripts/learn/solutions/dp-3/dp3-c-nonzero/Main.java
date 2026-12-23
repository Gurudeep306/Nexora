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
    static long C(long t, int k) {       // t choose k, for k <= 3
        if (k < 0 || k > t) return 0;
        if (k == 0) return 1;
        if (k == 1) return t;
        if (k == 2) return t * (t - 1) / 2;
        return t * (t - 1) * (t - 2) / 6;
    }

    public static void main(String[] args) throws IOException {
        String N = ns();
        int K = ni();
        int L = N.length(), used = 0;
        long[] P9 = {1, 9, 81, 729};
        long tot = 0;
        for (int i = 0; i < L; i++) {
            int dig = N.charAt(i) - '0', tail = L - 1 - i;
            for (int d = 0; d < dig; d++) {   // a smaller digit frees the tail
                int k = K - used - (d != 0 ? 1 : 0);
                if (k >= 0 && k <= tail) tot += C(tail, k) * P9[k];
            }
            if (dig != 0) used++;
            if (used > K) break;
        }
        if (used == K) tot++;                 // N itself
        System.out.println(tot);
    }
}
