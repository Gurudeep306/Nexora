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
        long total = 0;
        for (int b = 0; b < 31; b++) {
            long c = 0;
            for (int v : a) c += v >> b & 1;
            total += c * (n - c);               // pairs that differ at bit b
        }
        System.out.println(total);
    }
}
