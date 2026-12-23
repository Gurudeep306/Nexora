import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int r = (int) nl();
        HashMap<Long, Integer> edges = new HashMap<>();
        int most = 0;
        for (int i = 0; i < r; i++) {
            int c = (int) nl();
            long x = 0;
            for (int j = 0; j < c; j++) {
                x += nl();
                if (j + 1 < c) most = Math.max(most, edges.merge(x, 1, Integer::sum));
            }
        }
        System.out.println(r - most);
    }
}
