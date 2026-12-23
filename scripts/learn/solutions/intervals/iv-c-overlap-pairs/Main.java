import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] S = new int[n], E = new int[n];
        for (int i = 0; i < n; i++) { S[i] = ni(); E[i] = ni(); }
        Arrays.sort(E);
        long apart = 0;
        for (int s : S) {
            int lo = 0, hi = n;                 // first end >= s
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (E[mid] < s) lo = mid + 1; else hi = mid; }
            apart += lo;
        }
        System.out.println((long) n * (n - 1) / 2 - apart);
    }
}
