import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long[] a = new long[n];
        long total = 0;
        for (int i = 0; i < n; i++) { a[i] = nl(); total += a[i]; }
        long left = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            long right = total - left - a[i];
            if (i > 0) sb.append(' ');
            sb.append(Math.abs(left - right));
            left += a[i];
        }
        System.out.println(sb);
    }
}
