import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl(), m = (int) nl();
        long[] k = new long[n];
        for (int i = 0; i < n; i++) k[i] = nl();
        Arrays.sort(k);
        int[] len = new int[m];
        for (int i = 0; i < n; i++) if (i == 0 || k[i] != k[i - 1]) len[(int) (k[i] % m)]++;
        int longest = 0, empty = 0;
        for (int x : len) { longest = Math.max(longest, x); if (x == 0) empty++; }
        System.out.println(longest + " " + empty);
    }
}
