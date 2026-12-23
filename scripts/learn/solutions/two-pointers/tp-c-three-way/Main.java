import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long p = nl();
        long[] a = new long[n];
        for (int k = 0; k < n; k++) a[k] = nl();
        int lo = 0, mid = 0, hi = n - 1;
        while (mid <= hi) {
            if (a[mid] < p) { long t = a[lo]; a[lo] = a[mid]; a[mid] = t; lo++; mid++; }
            else if (a[mid] == p) mid++;
            else { long t = a[mid]; a[mid] = a[hi]; a[hi] = t; hi--; }
        }
        StringBuilder sb = new StringBuilder();
        sb.append(lo).append(' ').append(mid).append('\n');
        for (int k = 0; k < n; k++) { if (k > 0) sb.append(' '); sb.append(a[k]); }
        System.out.println(sb);
    }
}
