import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long k = nl();
        long[] a = new long[n];
        for (int x = 0; x < n; x++) a[x] = nl();
        int i = 0, j = 1;
        boolean found = false;
        while (j < n) {
            if (i == j) { j++; continue; }
            long d = a[j] - a[i];
            if (d == k) { found = true; break; }
            if (d < k) j++; else i++;
        }
        System.out.println(found ? "YES" : "NO");
    }
}
