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
        int n = ni();
        long T = nl();
        long[][] c = new long[n][2];
        for (int i = 0; i < n; i++) { c[i][0] = nl(); c[i][1] = nl(); }
        Arrays.sort(c, (a, b) -> Long.compare(a[0], b[0]));   // by start
        long covered = 0; int used = 0, k = 0;
        while (covered < T) {
            long best = covered;
            while (k < n && c[k][0] <= covered) best = Math.max(best, c[k++][1]);
            if (best == covered) { System.out.println(-1); return; }   // nothing crosses covered
            covered = best; used++;
        }
        System.out.println(used);
    }
}
