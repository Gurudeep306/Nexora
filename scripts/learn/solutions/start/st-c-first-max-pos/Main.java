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
        long best = 0;
        int pos = 0;
        for (int i = 1; i <= n; i++) {
            long x = nextLong();
            if (i == 1 || x > best) {     // strictly larger: ties keep the first
                best = x;
                pos = i;
            }
        }
        System.out.println(pos);
    }
}
