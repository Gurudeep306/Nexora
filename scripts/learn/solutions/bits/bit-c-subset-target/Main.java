import java.io.*;
import java.util.*;

public class Main {
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st;
    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(next());
        long S = Long.parseLong(next());
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(next());
        long[] sum = new long[1 << n];
        long cnt = S == 0 ? 1 : 0;                              // the empty subset
        for (int mask = 1; mask < (1 << n); mask++) {
            int low = Integer.numberOfTrailingZeros(mask);
            sum[mask] = sum[mask & (mask - 1)] + a[low];        // a smaller subset plus one item
            if (sum[mask] == S) cnt++;
        }
        System.out.println(cnt);
    }
}
