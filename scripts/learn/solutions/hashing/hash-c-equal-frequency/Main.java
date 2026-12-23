import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = (int) nl();
        HashMap<Long, Integer> cnt = new HashMap<>(2 * n);
        long[] ff = new long[n + 2];
        long best = 0, maxf = 0;
        for (long L = 1; L <= n; L++) {
            long x = nl();
            int c = cnt.getOrDefault(x, 0);
            ff[c]--;
            c++;
            cnt.put(x, c);
            ff[c]++;
            maxf = Math.max(maxf, c);
            if (maxf == 1 || ff[(int) maxf] * maxf + 1 == L
                    || (ff[(int) maxf] == 1 && ff[(int) maxf - 1] * (maxf - 1) + maxf == L))
                best = L;
        }
        System.out.println(best);
    }
}
