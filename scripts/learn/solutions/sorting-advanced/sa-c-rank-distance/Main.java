import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] p = new int[n], pos = new int[n + 1], tree = new int[n + 1];
        for (int i = 0; i < n; i++) p[i] = ni();
        for (int i = 0; i < n; i++) pos[ni()] = i;
        long inv = 0;
        for (int i = 0; i < n; i++) {
            int b = pos[p[i]] + 1, s = 0;
            for (int k = b; k > 0; k -= k & -k) s += tree[k];
            inv += i - s;
            for (int k = b; k <= n; k += k & -k) tree[k]++;
        }
        System.out.println(inv);
    }
}
