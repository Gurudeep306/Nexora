import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    static int r, c;
    static long[][] M;

    static long countLE(long x) {
        int i = r - 1, j = 0;
        long cnt = 0;
        while (i >= 0 && j < c) {
            if (M[i][j] <= x) { cnt += i + 1; j++; }
            else i--;
        }
        return cnt;
    }

    public static void main(String[] args) throws IOException {
        r = ni(); c = ni();
        long k = nl();
        M = new long[r][c];
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) M[i][j] = nl();
        long lo = M[0][0], hi = M[r - 1][c - 1];
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (countLE(mid) >= k) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}
