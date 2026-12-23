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
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(next());
        int[] x = new int[1 << n];
        int best = 0;
        for (int mask = 1; mask < (1 << n); mask++) {
            x[mask] = x[mask & (mask - 1)] ^ a[Integer.numberOfTrailingZeros(mask)];
            best = Math.max(best, x[mask]);
        }
        System.out.println(best);
    }
}
