import java.io.*;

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
        long[] g = new long[n], c = new long[n];
        for (int i = 0; i < n; i++) g[i] = nl();
        for (int i = 0; i < n; i++) c[i] = nl();
        long total = 0, tank = 0; int start = 0;
        for (int i = 0; i < n; i++) {
            total += g[i] - c[i];
            tank += g[i] - c[i];
            if (tank < 0) { start = i + 1; tank = 0; }   // starts up to i all fail
        }
        System.out.println(total < 0 ? -1 : start);
    }
}
