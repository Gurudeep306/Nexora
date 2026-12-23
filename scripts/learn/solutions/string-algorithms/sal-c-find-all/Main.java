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
        char[] t = next().toCharArray(), p = next().toCharArray();
        int n = t.length, m = p.length;
        int[] pi = new int[m];
        for (int i = 1; i < m; i++) {
            int j = pi[i - 1];
            while (j > 0 && p[i] != p[j]) j = pi[j - 1];
            if (p[i] == p[j]) j++;
            pi[i] = j;
        }
        StringBuilder pos = new StringBuilder();
        int count = 0;
        for (int i = 0, j = 0; i < n; i++) {
            while (j > 0 && t[i] != p[j]) j = pi[j - 1];
            if (t[i] == p[j]) j++;
            if (j == m) {                       // a full match ends at i
                if (count++ > 0) pos.append(' ');
                pos.append(i - m + 1);
                j = pi[j - 1];                  // overlapping matches
            }
        }
        System.out.print(count + "\n" + pos + "\n");
    }
}
