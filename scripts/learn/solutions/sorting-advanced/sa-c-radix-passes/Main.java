import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], out = new int[n];
        int mx = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); mx = Math.max(mx, a[i]); }
        StringBuilder sb = new StringBuilder();
        long exp = 1;
        do {
            int[] cnt = new int[10];
            for (int x : a) cnt[(int) (x / exp % 10)]++;
            for (int d = 1; d < 10; d++) cnt[d] += cnt[d - 1];
            for (int i = n - 1; i >= 0; i--) out[--cnt[(int) (a[i] / exp % 10)]] = a[i];
            int[] t = a; a = out; out = t;
            for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(a[i]); }
            sb.append('\n');
            exp *= 10;
        } while (exp <= mx);
        System.out.print(sb);
    }
}
