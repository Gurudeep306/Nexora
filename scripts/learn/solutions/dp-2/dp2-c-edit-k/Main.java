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
        String a = ns(), b = ns();
        int n = a.length(), m = b.length();
        if (Math.abs(n - m) > k) { System.out.println(-1); return; }
        final int BIG = k + 1;
        int[] prev = new int[m + 1], cur = new int[m + 1];
        java.util.Arrays.fill(prev, BIG);
        for (int j = 0; j <= Math.min(m, k); j++) prev[j] = j;
        for (int i = 1; i <= n; i++) {
            int lo = Math.max(0, i - k), hi = Math.min(m, i + k);
            char c = a.charAt(i - 1);
            for (int j = lo; j <= hi; j++) {
                if (j == 0) { cur[0] = Math.min(i, BIG); continue; }
                int v;
                if (c == b.charAt(j - 1)) v = prev[j - 1];
                else {
                    int up = j <= i - 1 + k ? prev[j] : BIG;       // inside the previous band?
                    int left = j - 1 >= lo ? cur[j - 1] : BIG;     // inside this band?
                    v = 1 + Math.min(up, Math.min(left, prev[j - 1]));
                }
                cur[j] = Math.min(v, BIG);
            }
            int[] t = prev; prev = cur; cur = t;
        }
        System.out.println(prev[m] <= k ? prev[m] : -1);
    }
}
