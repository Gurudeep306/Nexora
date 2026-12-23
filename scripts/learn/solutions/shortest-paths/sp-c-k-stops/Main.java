import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m], ew = new int[m];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); ew[i] = ni(); }
        int k = ni();
        long INF = Long.MAX_VALUE;
        long[] d = new long[n + 1];
        Arrays.fill(d, INF);
        d[1] = 0;
        for (int round = 0; round <= k; round++) { // k + 1 flights at most
            long[] nd = d.clone();                 // read only last round's prices
            for (int i = 0; i < m; i++)
                if (d[eu[i]] != INF && d[eu[i]] + ew[i] < nd[ev[i]]) nd[ev[i]] = d[eu[i]] + ew[i];
            d = nd;
        }
        System.out.println(d[n] == INF ? -1 : d[n]);
    }
}
