import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long k = nl();
        long[] R = new long[n + 1];
        long p = 0;
        for (int i = 0; i < n; i++) { p += nl(); R[i + 1] = Math.floorMod(p, k); }
        Arrays.sort(R);
        long pairs = 0;
        for (int i = 0, j; i <= n; i = j) {
            j = i;
            while (j <= n && R[j] == R[i]) j++;
            long c = j - i;
            pairs += c * (c - 1) / 2;
        }
        System.out.println(pairs);
    }
}
