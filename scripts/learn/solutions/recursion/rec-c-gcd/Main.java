import java.io.*;
import java.util.*;

public class Main {
    static long gcd(long a, long b) {
        if (b == 0) return a;          // base case
        return gcd(b, a % b);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(in.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(in.readLine());
            sb.append(gcd(Long.parseLong(st.nextToken()), Long.parseLong(st.nextToken()))).append('\n');
        }
        System.out.print(sb);
    }
}
