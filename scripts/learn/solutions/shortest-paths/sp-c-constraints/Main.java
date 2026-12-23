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
        int[] ea = new int[m], eb = new int[m], ec = new int[m]; // arrow b -> a of weight c
        for (int i = 0; i < m; i++) { ea[i] = ni(); eb[i] = ni(); ec[i] = ni(); }
        long[] d = new long[n + 1];
        for (int round = 1; round <= n; round++) {
            boolean changed = false;
            for (int i = 0; i < m; i++)
                if (d[eb[i]] + ec[i] < d[ea[i]]) { d[ea[i]] = d[eb[i]] + ec[i]; changed = true; } // enforce x_a <= x_b + c
            if (!changed) {
                long lo = Long.MAX_VALUE;
                for (int v = 1; v <= n; v++) lo = Math.min(lo, d[v]);
                StringBuilder sb = new StringBuilder("YES\n");
                for (int v = 1; v <= n; v++) sb.append(d[v] - lo).append(v == n ? '\n' : ' ');
                System.out.print(sb);
                return;
            }
        }
        System.out.println("NO");
    }
}
