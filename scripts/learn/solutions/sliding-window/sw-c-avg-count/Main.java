import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), k = (int) nl();
        long t = nl();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        long need = k * t, s = 0;
        for (int i = 0; i < k; i++) s += a[i];
        int cnt = s >= need ? 1 : 0;
        for (int r = k; r < n; r++) {
            s += a[r] - a[r - k];
            if (s >= need) cnt++;
        }
        System.out.println(cnt);
    }
}
