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
        long[] d = new long[n + 1]; // a virtual node points to everyone with weight 0
        for (int round = 1; round <= n; round++) {
            boolean changed = false;
            for (int i = 0; i < m; i++)
                if (d[eu[i]] + ew[i] < d[ev[i]]) { d[ev[i]] = d[eu[i]] + ew[i]; changed = true; }
            if (!changed) { System.out.println("NO"); return; }
        }
        System.out.println("YES"); // round n still improved something
    }
}
