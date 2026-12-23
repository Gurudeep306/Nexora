import java.io.*;
import java.util.*;

public class Main {
    static long[] w;

    static int days(long cap) {                          // greedy: fill each day as much as fits
        int used = 1; long load = 0;
        for (long x : w) {
            if (load + x > cap) { used++; load = 0; }
            load += x;
        }
        return used;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), d = Integer.parseInt(st.nextToken());
        w = new long[n];
        st = new StringTokenizer(br.readLine());
        long lo = 0, hi = 0;
        for (int i = 0; i < n; i++) { w[i] = Long.parseLong(st.nextToken()); lo = Math.max(lo, w[i]); hi += w[i]; }
        while (lo < hi) {                                // first capacity with days <= d
            long mid = (lo + hi) / 2;
            if (days(mid) <= d) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}
