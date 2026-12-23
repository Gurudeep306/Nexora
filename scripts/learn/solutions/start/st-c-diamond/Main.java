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
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.append(" ".repeat(n - i)).append("*".repeat(2 * i - 1)).append('\n');
        for (int i = n - 1; i >= 1; i--) sb.append(" ".repeat(n - i)).append("*".repeat(2 * i - 1)).append('\n');
        System.out.print(sb);
    }
}
