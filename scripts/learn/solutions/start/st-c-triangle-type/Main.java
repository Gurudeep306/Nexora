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
        long[] s = { nextLong(), nextLong(), nextLong() };
        Arrays.sort(s);
        long a = s[0], b = s[1], c = s[2];
        String ans;
        if (a + b <= c) ans = "Invalid";              // long: a + b can reach 2e9
        else if (a == c) ans = "Equilateral";
        else if (a == b || b == c) ans = "Isosceles";
        else ans = "Scalene";
        System.out.println(ans);
    }
}
