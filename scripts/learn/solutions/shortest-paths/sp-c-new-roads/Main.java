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
        int n = ni();
        long[][] d = new long[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) d[i][j] = ni();
        int k = ni();
        StringBuilder sb = new StringBuilder();
        for (int q = 0; q < k; q++) {
            int a = ni() - 1, b = ni() - 1;
            long c = ni();
            if (c < d[a][b])
                for (int i = 0; i < n; i++)
                    for (int j = 0; j < n; j++) { // use the new road once, in either direction
                        long best = Math.min(d[i][a] + c + d[b][j], d[i][b] + c + d[a][j]);
                        if (best < d[i][j]) d[i][j] = best;
                    }
            long sum = 0;
            for (long[] row : d) for (long x : row) sum += x;
            sb.append(sum / 2).append(q + 1 == k ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}
