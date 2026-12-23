import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        long k = nl();
        HashMap<Long, Integer> first = new HashMap<>();
        first.put(0L, -1);
        long r = 0;
        boolean ok = false;
        for (int j = 0; j < n; j++) {
            r = (r + nl()) % k;
            Integer f = first.get(r);
            if (f == null) first.put(r, j);
            else if (j - f >= 2) { ok = true; break; }
        }
        System.out.println(ok ? "YES" : "NO");
    }
}
