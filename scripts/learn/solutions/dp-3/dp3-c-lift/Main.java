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
        long X = nl();
        long[] w = new long[n];
        for (int i = 0; i < n; i++) w[i] = nl();
        int FULL = 1 << n;
        int[] trips = new int[FULL];
        long[] load = new long[FULL];
        trips[0] = 1; load[0] = 0;
        for (int S = 1; S < FULL; S++) {
            trips[S] = n + 1; load[S] = 0;
            for (int i = 0; i < n; i++) {
                if ((S >> i & 1) == 0) continue;
                int P = S ^ (1 << i);
                int r; long l;
                if (load[P] + w[i] <= X) { r = trips[P]; l = load[P] + w[i]; }
                else { r = trips[P] + 1; l = w[i]; }
                if (r < trips[S] || (r == trips[S] && l < load[S])) { trips[S] = r; load[S] = l; }
            }
        }
        System.out.println(trips[FULL - 1]);
    }
}
