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
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int x = ni();
            int lo = 0, hi = n;                 // first start > x
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (S[mid] <= x) lo = mid + 1; else hi = mid; }
            int i = lo - 1;
            if (i >= 0 && x <= E[i]) sb.append(S[i]).append(' ').append(E[i]).append('\n');
            else sb.append("-1\n");
        }
        System.out.print(sb);
    }
}
