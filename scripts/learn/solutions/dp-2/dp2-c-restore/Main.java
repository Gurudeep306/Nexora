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
        final long MOD = 1_000_000_007L;
        String s = ns();
        long k = nl();
        int n = s.length(), D = Long.toString(k).length();
        long[] ways = new long[n + 1];
        ways[n] = 1;                                         // nothing left: one way
        for (int i = n - 1; i >= 0; i--) {
            if (s.charAt(i) == '0') continue;                // no leading zeros
            long val = 0, total = 0;
            for (int j = i; j < n && j < i + D; j++) {       // first number s[i..j]
                val = val * 10 + (s.charAt(j) - '0');
                if (val > k) break;
                total += ways[j + 1];
            }
            ways[i] = total % MOD;
        }
        System.out.println(ways[0]);
    }
}
