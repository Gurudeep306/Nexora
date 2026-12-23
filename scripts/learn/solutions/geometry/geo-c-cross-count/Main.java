import java.io.*;

public class Main {
    static long[] ax, ay, bx, by;

    static long orient(long px, long py, long qx, long qy, long rx, long ry) { return (qx - px) * (ry - py) - (qy - py) * (rx - px); }
    static boolean inBox(long px, long py, long qx, long qy, long rx, long ry) {
        return Math.min(px, qx) <= rx && rx <= Math.max(px, qx) && Math.min(py, qy) <= ry && ry <= Math.max(py, qy);
    }

    static boolean meet(int i, int j) {
        long d1 = orient(ax[i], ay[i], bx[i], by[i], ax[j], ay[j]), d2 = orient(ax[i], ay[i], bx[i], by[i], bx[j], by[j]);
        long d3 = orient(ax[j], ay[j], bx[j], by[j], ax[i], ay[i]), d4 = orient(ax[j], ay[j], bx[j], by[j], bx[i], by[i]);
        if (Long.signum(d1) * Long.signum(d2) < 0 && Long.signum(d3) * Long.signum(d4) < 0) return true;   // a proper crossing
        return (d1 == 0 && inBox(ax[i], ay[i], bx[i], by[i], ax[j], ay[j])) || (d2 == 0 && inBox(ax[i], ay[i], bx[i], by[i], bx[j], by[j]))
            || (d3 == 0 && inBox(ax[j], ay[j], bx[j], by[j], ax[i], ay[i])) || (d4 == 0 && inBox(ax[j], ay[j], bx[j], by[j], bx[i], by[i]));
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        ax = new long[n]; ay = new long[n]; bx = new long[n]; by = new long[n];
        for (int i = 0; i < n; i++) {
            in.nextToken(); ax[i] = (long) in.nval;
            in.nextToken(); ay[i] = (long) in.nval;
            in.nextToken(); bx[i] = (long) in.nval;
            in.nextToken(); by[i] = (long) in.nval;
        }
        long total = 0;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (meet(i, j)) total++;
        System.out.println(total);
    }
}
