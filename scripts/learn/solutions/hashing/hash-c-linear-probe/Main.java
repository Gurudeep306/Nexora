import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int m = (int) nl(), n = (int) nl();
        long[] t = new long[m];
        Arrays.fill(t, -1);
        for (int i = 0; i < n; i++) {
            long k = nl();
            int p = (int) (k % m);
            while (t[p] != -1) p = (p + 1) % m;
            t[p] = k;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) sb.append(t[i]).append(i + 1 < m ? ' ' : '\n');
        System.out.print(sb);
    }
}
