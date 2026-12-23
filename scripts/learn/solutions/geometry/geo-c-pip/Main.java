import java.io.*;

public class Main {
    static long[] xs, ys;

    static String locate(long qx, long qy) {
        int n = xs.length;
        boolean inside = false;
        for (int i = 0; i < n; i++) {
            long ax = xs[i], ay = ys[i], bx = xs[(i + 1) % n], by = ys[(i + 1) % n];
            long o = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax);
            if (o == 0 && Math.min(ax, bx) <= qx && qx <= Math.max(ax, bx) && Math.min(ay, by) <= qy && qy <= Math.max(ay, by))
                return "BOUNDARY";
            // exactly one end strictly above Q, and the edge passes to the right of Q
            if ((ay > qy) != (by > qy) && (o > 0) == (by > ay)) inside = !inside;
        }
        return inside ? "INSIDE" : "OUTSIDE";
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        xs = new long[n]; ys = new long[n];
        for (int i = 0; i < n; i++) {
            in.nextToken(); xs[i] = (long) in.nval;
            in.nextToken(); ys[i] = (long) in.nval;
        }
        in.nextToken();
        int q = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            in.nextToken(); long qx = (long) in.nval;
            in.nextToken(); long qy = (long) in.nval;
            out.append(locate(qx, qy)).append('\n');
        }
        System.out.print(out);
    }
}
