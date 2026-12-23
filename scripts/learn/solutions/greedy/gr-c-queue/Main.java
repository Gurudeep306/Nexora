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
        long[][] p = new long[n][];
        for (int i = 0; i < n; i++) p[i] = new long[]{nl(), nl()};
        Arrays.sort(p, (a, b) -> a[0] != b[0] ? Long.compare(b[0], a[0]) : Long.compare(a[1], b[1]));   // tallest first
        ArrayList<long[]> q = new ArrayList<>();
        for (long[] x : p) q.add((int) x[1], x);        // k taller people are in front
        StringBuilder sb = new StringBuilder();
        for (long[] x : q) sb.append(x[0]).append(' ').append(x[1]).append('\n');
        System.out.print(sb);
    }
}
