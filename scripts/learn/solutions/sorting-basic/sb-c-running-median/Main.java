import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] s = new long[n];
        StringBuilder sb = new StringBuilder();
        for (int t = 0; t < n; t++) {
            long x = nl();
            int j = t - 1;
            while (j >= 0 && s[j] > x) { s[j + 1] = s[j]; j--; }
            s[j + 1] = x;
            sb.append(s[t / 2]).append(t + 1 < n ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}
