import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long t = nl();
        int[] first = new int[2 * n + 3];
        Arrays.fill(first, -2);
        int bal = 0, best = 0;
        for (int j = 0; j < n; j++) {
            bal += nl() > t ? 1 : -1;
            if (bal > 0) best = j + 1;
            else if (first[bal + n] != -2) best = Math.max(best, j - first[bal + n]);
            if (first[bal + n + 1] == -2) first[bal + n + 1] = j;
        }
        System.out.println(best);
    }
}
