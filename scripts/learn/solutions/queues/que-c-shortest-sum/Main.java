import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in);
        long k = next(in);
        long[] P = new long[n + 1];
        for (int i = 0; i < n; i++) P[i + 1] = P[i] + next(in);
        int[] d = new int[n + 1];
        int h = 0, t = 0;                                  // starts with increasing prefix sums
        int best = n + 1;
        for (int j = 0; j <= n; j++) {
            while (h < t && P[j] - P[d[h]] >= k) best = Math.min(best, j - d[h++]);   // found its partner
            while (h < t && P[d[t - 1]] >= P[j]) t--;     // beaten by j: later and no larger
            d[t++] = j;
        }
        System.out.println(best <= n ? best : -1);
    }

    static long next(DataInputStream in) throws IOException {
        int c = in.read();
        while (c != '-' && (c < '0' || c > '9')) c = in.read();
        boolean neg = c == '-';
        if (neg) c = in.read();
        long r = 0;
        while (c >= '0' && c <= '9') { r = r * 10 + (c - '0'); c = in.read(); }
        return neg ? -r : r;
    }
}
