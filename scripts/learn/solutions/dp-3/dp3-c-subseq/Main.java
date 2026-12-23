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
        int n = ni(), k = ni();
        long[] a = new long[n], dp = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int[] dq = new int[n];
        int head = 0, tail = 0;
        long best = Long.MIN_VALUE;
        for (int i = 0; i < n; i++) {
            while (tail > head && dq[head] < i - k) head++;
            dp[i] = a[i] + Math.max(0, tail > head ? dp[dq[head]] : 0);   // extend the best, or start at i
            while (tail > head && dp[dq[tail - 1]] <= dp[i]) tail--;
            dq[tail++] = i;
            best = Math.max(best, dp[i]);
        }
        System.out.println(best);
    }
}
