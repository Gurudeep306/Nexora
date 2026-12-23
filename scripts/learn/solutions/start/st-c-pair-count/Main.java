import java.io.*;
import java.util.*;

public class Main {
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
    static StringTokenizer st;
    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }
    static int nextInt() throws IOException { return Integer.parseInt(next()); }
    static long nextLong() throws IOException { return Long.parseLong(next()); }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long k = nextLong();
        HashMap<Long, Integer> seen = new HashMap<>();
        long count = 0;                          // up to ~2e10 pairs
        for (int i = 0; i < n; i++) {
            long x = nextLong();
            count += seen.getOrDefault(k - x, 0); // partners seen before x
            seen.merge(x, 1, Integer::sum);       // add x only after counting
        }
        System.out.println(count);
    }
}
