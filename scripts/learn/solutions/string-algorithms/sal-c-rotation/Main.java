import java.io.*;

public class Main {
    static byte[] buf;
    static int bp = 0;

    static String next() {
        while (buf[bp] <= ' ') bp++;
        int s = bp;
        while (bp < buf.length && buf[bp] > ' ') bp++;
        return new String(buf, s, bp - s);
    }

    public static void main(String[] args) throws IOException {
        buf = System.in.readAllBytes();
        int n = Integer.parseInt(next());
        char[] a = next().toCharArray(), b = next().toCharArray();
        int[] pi = new int[n];
        for (int i = 1; i < n; i++) {
            int j = pi[i - 1];
            while (j > 0 && b[i] != b[j]) j = pi[j - 1];
            if (b[i] == b[j]) j++;
            pi[i] = j;
        }
        for (int i = 0, j = 0; i < 2 * n - 1; i++) {   // text = a + a
            char ch = a[i % n];
            while (j > 0 && ch != b[j]) j = pi[j - 1];
            if (ch == b[j]) j++;
            if (j == n) {
                System.out.println(i - n + 1);
                return;
            }
        }
        System.out.println(-1);
    }
}
