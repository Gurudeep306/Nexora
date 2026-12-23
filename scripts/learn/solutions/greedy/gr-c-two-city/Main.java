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
        long[][] p = new long[2 * n][2];
        for (int i = 0; i < 2 * n; i++) { p[i][0] = nl(); p[i][1] = nl(); }
        Arrays.sort(p, (x, y) -> Long.compare(x[0] - x[1], y[0] - y[1]));
        long total = 0;
        for (int i = 0; i < 2 * n; i++) total += i < n ? p[i][0] : p[i][1];   // cheapest switches go to A
        System.out.println(total);
    }
}
