import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String a = in.readLine().trim(), b = in.readLine().trim();
        int[] f = new int[26], g = new int[26];
        Arrays.fill(f, -1);
        Arrays.fill(g, -1);
        boolean ok = a.length() == b.length();
        for (int i = 0; ok && i < a.length(); i++) {
            int x = a.charAt(i) - 'a', y = b.charAt(i) - 'a';
            if ((f[x] != -1 && f[x] != y) || (g[y] != -1 && g[y] != x)) ok = false;
            f[x] = y;
            g[y] = x;
        }
        System.out.println(ok ? "YES" : "NO");
    }
}
