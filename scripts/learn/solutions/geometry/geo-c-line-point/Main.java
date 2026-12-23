import java.io.*;

public class Main {
    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }

    static String frac(long p, long q) {
        if (q < 0) { p = -p; q = -q; }
        long g = gcd(Math.abs(p), q);
        p /= g; q /= g;
        return q == 1 ? Long.toString(p) : p + "/" + q;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int q = (int) in.nval;
        StringBuilder out = new StringBuilder();
        long[] v = new long[8];
        while (q-- > 0) {
            for (int i = 0; i < 8; i++) { in.nextToken(); v[i] = (long) in.nval; }
            long ax = v[0], ay = v[1], cx = v[4], cy = v[5];
            long ux = v[2] - ax, uy = v[3] - ay, vx = v[6] - cx, vy = v[7] - cy;
            long den = ux * vy - uy * vx;                          // cross(B − A, D − C)
            if (den == 0) {
                boolean on = ux * (cy - ay) - uy * (cx - ax) == 0; // is C on line AB?
                out.append(on ? "SAME\n" : "PARALLEL\n");
                continue;
            }
            long num = (cx - ax) * vy - (cy - ay) * vx;            // cross(C − A, D − C)
            // X = A + (num / den)·(B − A), written over the common denominator den
            out.append(frac(ax * den + num * ux, den)).append(' ').append(frac(ay * den + num * uy, den)).append('\n');
        }
        System.out.print(out);
    }
}
