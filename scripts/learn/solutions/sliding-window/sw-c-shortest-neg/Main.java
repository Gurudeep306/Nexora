import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long S = nl();
        long[] P = new long[n + 1];
        for (int i = 0; i < n; i++) P[i + 1] = P[i] + nl();
        int[] dq = new int[n + 1];
        int h = 0, t = 0, best = n + 1;
        for (int j = 0; j <= n; j++) {
            while (t > h && P[j] - P[dq[h]] >= S) { best = Math.min(best, j - dq[h]); h++; }
            while (t > h && P[dq[t - 1]] >= P[j]) t--;
            dq[t++] = j;
        }
        System.out.println(best > n ? -1 : best);
    }
}
