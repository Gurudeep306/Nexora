import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), k = (int) nl();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        int[] dq = new int[n];
        int h = 0, t = 0;
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < n; r++) {
            while (t > h && a[dq[t - 1]] >= a[r]) t--;
            dq[t++] = r;
            if (dq[h] == r - k) h++;
            if (r >= k - 1) {
                if (sb.length() > 0) sb.append(' ');
                sb.append(a[dq[h]]);
            }
        }
        System.out.println(sb);
    }
}
