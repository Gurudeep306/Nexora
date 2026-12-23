import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    public static void main(String[] args) throws IOException {
        int r = ni(), c = ni(), N = r * c;
        int[] a = new int[N];
        for (int i = 0; i < N; i++) a[i] = ni();
        // sort cells by value, largest first, packed as (value << 20 | index)
        long[] key = new long[N];
        for (int i = 0; i < N; i++) key[i] = ((long) a[i] << 20) | i;
        Arrays.sort(key);
        int[] best = new int[N]; // most cells on a climb that starts here
        int ans = 1;
        for (int k = N - 1; k >= 0; k--) {
            int i = (int) (key[k] & ((1 << 20) - 1));
            int y = i / c, x = i % c, b = 1;
            if (y > 0 && a[i - c] > a[i]) b = Math.max(b, best[i - c] + 1);
            if (y < r - 1 && a[i + c] > a[i]) b = Math.max(b, best[i + c] + 1);
            if (x > 0 && a[i - 1] > a[i]) b = Math.max(b, best[i - 1] + 1);
            if (x < c - 1 && a[i + 1] > a[i]) b = Math.max(b, best[i + 1] + 1);
            best[i] = b;
            ans = Math.max(ans, b);
        }
        System.out.println(ans);
    }
}
