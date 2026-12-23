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
        int n = s.length();
        long[] below = new long[n], cur = new long[n];          // row i + 1 and row i
        for (int i = n - 1; i >= 0; i--) {
            java.util.Arrays.fill(cur, 0);
            cur[i] = 1;
            for (int j = i + 1; j < n; j++) {
                long inner = j - 1 >= i + 1 ? below[j - 1] : 0;
                long v = below[j] + cur[j - 1] - inner;           // avoid i, or avoid j
                if (s.charAt(i) == s.charAt(j)) v += inner + 1;   // use both ends
                cur[j] = ((v % MOD) + MOD) % MOD;
            }
            long[] t = below; below = cur; cur = t;
        }
        System.out.println(below[n - 1]);
    }
}
