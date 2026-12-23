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
        int q = nextInt();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long n = nextLong();
            sb.append(n * (n + 1) / 2).append('\n');   // n(n+1) fits in a long
        }
        System.out.print(sb);
    }
}
