import java.io.*;
import java.util.*;

public class Main {
    static boolean upper(long x, long y) { return y > 0 || (y == 0 && x > 0); }   // angle in [0°, 180°)

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        long[][] p = new long[n][2];
        for (int i = 0; i < n; i++) {
            in.nextToken(); p[i][0] = (long) in.nval;
            in.nextToken(); p[i][1] = (long) in.nval;
        }
        Arrays.sort(p, (a, b) -> {
            boolean ha = upper(a[0], a[1]), hb = upper(b[0], b[1]);
            if (ha != hb) return ha ? -1 : 1;                        // the upper half comes first
            long c = a[0] * b[1] - a[1] * b[0];
            if (c != 0) return c > 0 ? -1 : 1;                       // b counter-clockwise from a: a first
            return Long.compare(a[0] * a[0] + a[1] * a[1], b[0] * b[0] + b[1] * b[1]);   // nearer first
        });
        StringBuilder out = new StringBuilder();
        for (long[] q : p) out.append(q[0]).append(' ').append(q[1]).append('\n');
        System.out.print(out);
    }
}
