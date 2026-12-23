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
        int x = 0;
        for (int i = 0; i < n; i++) { a[i] = Integer.parseInt(next()); x ^= a[i]; }   // x = p ^ q
        int low = x & -x;                           // a bit where p and q differ
        int p = 0, q = 0;
        for (int v : a) { if ((v & low) != 0) p ^= v; else q ^= v; }
        System.out.println(Math.min(p, q) + " " + Math.max(p, q));
    }
}
