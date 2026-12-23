import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long[] a = new long[n];
        for (int k = 0; k < n; k++) a[k] = nl();
        long pivot = a[n - 1];
        int i = 0;
        for (int j = 0; j < n - 1; j++)
            if (a[j] < pivot) { long t = a[i]; a[i] = a[j]; a[j] = t; i++; }
        long t = a[i]; a[i] = a[n - 1]; a[n - 1] = t;
        StringBuilder sb = new StringBuilder();
        sb.append(i).append('\n');
        for (int k = 0; k < n; k++) { if (k > 0) sb.append(' '); sb.append(a[k]); }
        System.out.println(sb);
    }
}
