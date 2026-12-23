import java.io.*;

public class Main {
    static long orient(long ax, long ay, long bx, long by, long cx, long cy) {
        return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    }

    // P is on segment AB, given that it is on the line AB
    static boolean inBox(long ax, long ay, long bx, long by, long px, long py) {
        return Math.min(ax, bx) <= px && px <= Math.max(ax, bx) && Math.min(ay, by) <= py && py <= Math.max(ay, by);
    }

    static boolean meet(long[] v) {
        long ax = v[0], ay = v[1], bx = v[2], by = v[3], cx = v[4], cy = v[5], dx = v[6], dy = v[7];
        long d1 = orient(ax, ay, bx, by, cx, cy), d2 = orient(ax, ay, bx, by, dx, dy);
        long d3 = orient(cx, cy, dx, dy, ax, ay), d4 = orient(cx, cy, dx, dy, bx, by);
        if (Long.signum(d1) * Long.signum(d2) < 0 && Long.signum(d3) * Long.signum(d4) < 0) return true;   // a proper crossing
        return (d1 == 0 && inBox(ax, ay, bx, by, cx, cy)) || (d2 == 0 && inBox(ax, ay, bx, by, dx, dy))
            || (d3 == 0 && inBox(cx, cy, dx, dy, ax, ay)) || (d4 == 0 && inBox(cx, cy, dx, dy, bx, by));
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int q = (int) in.nval;
        StringBuilder out = new StringBuilder();
        long[] v = new long[8];
        while (q-- > 0) {
            for (int i = 0; i < 8; i++) { in.nextToken(); v[i] = (long) in.nval; }
            out.append(meet(v) ? "YES\n" : "NO\n");
        }
        System.out.print(out);
    }
}
