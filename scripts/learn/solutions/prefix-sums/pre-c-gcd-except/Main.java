import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }
    static int gcd(int a, int b) { while (b != 0) { int t = a % b; a = b; b = t; } return a; }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], pre = new int[n + 1], ans = new int[n];
        for (int i = 0; i < n; i++) { a[i] = ni(); pre[i + 1] = gcd(pre[i], a[i]); }
        int suf = 0;
        for (int i = n - 1; i >= 0; i--) { ans[i] = gcd(pre[i], suf); suf = gcd(suf, a[i]); }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(ans[i]); }
        System.out.println(sb);
    }
}
