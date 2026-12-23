import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), m = (int) nl();
        long[] A = new long[n], B = new long[m];
        for (int k = 0; k < n; k++) A[k] = nl();
        for (int k = 0; k < m; k++) B[k] = nl();
        int need = (n + m + 1) / 2, i = 0, j = 0;
        long v = 0;
        for (int step = 0; step < need; step++) {
            if (j == m || (i < n && A[i] <= B[j])) v = A[i++];
            else v = B[j++];
        }
        System.out.println(v);
    }
}
