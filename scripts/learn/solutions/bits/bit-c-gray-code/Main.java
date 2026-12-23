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
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < (1 << n); i++) {
            int g = i ^ (i >> 1);                   // neighbours differ in one bit
            for (int b = n - 1; b >= 0; b--) sb.append((g >> b & 1) == 1 ? '1' : '0');
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
