import java.io.*;

public class Main {
    static byte[] buf;
    static int bp = 0;

    static int nextInt() {
        while (buf[bp] <= ' ') bp++;
        int x = 0;
        while (bp < buf.length && buf[bp] > ' ') x = x * 10 + (buf[bp++] - '0');
        return x;
    }

    public static void main(String[] args) throws IOException {
        buf = System.in.readAllBytes();
        while (buf[bp] <= ' ') bp++;
        int st = bp;
        while (bp < buf.length && buf[bp] > ' ') bp++;
        int n = bp - st, m = 2 * n + 1;
        byte[] t = new byte[m];
        for (int i = 0; i < n; i++) t[2 * i + 1] = buf[st + i];
        int[] d = new int[m];
        int l = 0, r = -1;
        for (int i = 0; i < m; i++) {
            int k = (i > r) ? 0 : Math.min(d[l + r - i], r - i);
            while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
            d[i] = k;
            if (i + k > r) { l = i - k; r = i + k; }
        }
        int q = nextInt();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt(), b = nextInt();
            sb.append(d[a + b + 1] >= b - a + 1 ? "YES\n" : "NO\n");   // centre of s[a..b] is t[a+b+1]
        }
        System.out.print(sb);
    }
}
