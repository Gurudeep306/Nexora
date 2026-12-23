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
        long[] c = new long[n], dp = new long[n];
        for (int i = 0; i < n; i++) c[i] = nl();
        int[] dq = new int[n];                        // dp values increase from front to back
        int head = 0, tail = 0;
        for (int i = 0; i < n; i++) {
            while (tail > head && dq[head] < i - k) head++;
            dp[i] = c[i] + (i < k ? 0 : dp[dq[head]]);   // first tower, or after the cheapest in reach
            while (tail > head && dp[dq[tail - 1]] >= dp[i]) tail--;
            dq[tail++] = i;
        }
        long ans = Long.MAX_VALUE;
        for (int i = n - k; i < n; i++) ans = Math.min(ans, dp[i]);   // the last tower is in the last k
        System.out.println(ans);
    }
}
