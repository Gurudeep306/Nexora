import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] h = new int[n], out = new int[n];
        for (int k = 0; k < n; k++) h[k] = ni();
        int i = 0, j = n - 1, lmax = 0, rmax = 0;
        while (i < j) {
            if (h[i] < h[j]) { lmax = Math.max(lmax, h[i]); out[i] = lmax - h[i]; i++; }
            else { rmax = Math.max(rmax, h[j]); out[j] = rmax - h[j]; j--; }
        }
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < n; k++) { if (k > 0) sb.append(' '); sb.append(out[k]); }
        System.out.println(sb);
    }
}
