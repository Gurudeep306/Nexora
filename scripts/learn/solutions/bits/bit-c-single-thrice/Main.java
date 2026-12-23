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
        int ans = 0;
        for (int b = 0; b < 31; b++) {
            int c = 0;
            for (int v : a) c += v >> b & 1;       // ones at bit b
            if (c % 3 != 0) ans |= 1 << b;
        }
        System.out.println(ans);
    }
}
