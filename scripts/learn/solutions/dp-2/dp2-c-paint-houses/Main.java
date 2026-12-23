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
        long R = nl(), G = nl(), B = nl();
        for (int i = 1; i < n; i++) {
            long r = nl(), g = nl(), b = nl();
            long nr = r + Math.min(G, B), ng = g + Math.min(R, B), nb = b + Math.min(R, G);   // a different colour before
            R = nr; G = ng; B = nb;
        }
        System.out.println(Math.min(R, Math.min(G, B)));
    }
}
