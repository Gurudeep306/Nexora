import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), m = (int) nl();
        long[] A = new long[n], B = new long[m];
        for (int k = 0; k < n; k++) A[k] = nl();
        for (int k = 0; k < m; k++) B[k] = nl();
        Arrays.sort(A);
        Arrays.sort(B);
        int i = 0, j = 0;
        long best = Long.MAX_VALUE;
        while (i < n && j < m) {
            best = Math.min(best, Math.abs(A[i] - B[j]));
            if (A[i] < B[j]) i++; else j++;
        }
        System.out.println(best);
    }
}
