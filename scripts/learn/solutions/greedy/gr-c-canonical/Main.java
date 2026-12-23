import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        int k = ni();
        int[] c = new int[k];
        for (int i = 0; i < k; i++) c[i] = ni();
        if (k < 2) { System.out.println(-1); return; }
        int B = c[k - 1] + c[k - 2];                    // a failure, if any, is below this
        int[] best = new int[B + 1];
        Arrays.fill(best, Integer.MAX_VALUE);
        best[0] = 0;
        for (int a = 1; a <= B; a++)
            for (int x : c)
                if (x <= a && best[a - x] + 1 < best[a]) best[a] = best[a - x] + 1;
        for (int x = 1; x <= B; x++) {
            int a = x, g = 0;
            for (int i = k - 1; i >= 0; i--) { g += a / c[i]; a %= c[i]; }   // greedy's count
            if (g > best[x]) { System.out.println(x); return; }
        }
        System.out.println(-1);
    }
}
