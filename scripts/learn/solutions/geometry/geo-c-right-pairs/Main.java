import java.io.*;
import java.util.*;

public class Main {
    static final long OFF = 10_000_000, W = 20_000_001;
    static long key(long x, long y) { return (x + OFF) * W + (y + OFF); }
    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        HashMap<Long, Long> cnt = new HashMap<>();
        long[] xs = new long[n], ys = new long[n];
        for (int i = 0; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            in.nextToken(); long y = (long) in.nval;
            long g = gcd(Math.abs(x), Math.abs(y));
            xs[i] = x / g; ys[i] = y / g;                        // the direction, as a reduced vector
            cnt.merge(key(xs[i], ys[i]), 1L, Long::sum);
        }
        long total = 0;
        for (Map.Entry<Long, Long> e : cnt.entrySet()) {
            long k = e.getKey(), x = k / W - OFF, y = k % W - OFF;
            total += e.getValue() * cnt.getOrDefault(key(-y, x), 0L);   // the direction 90° counter-clockwise
        }
        System.out.println(total);
    }
}
