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
        int x = 0;
        for (int i = 0; i <= n; i++) x ^= i;
        for (int i = 0; i < n; i++) x ^= Integer.parseInt(next());
        System.out.println(x);
    }
}
