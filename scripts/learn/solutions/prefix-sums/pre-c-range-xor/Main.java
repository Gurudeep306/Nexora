import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c < '0' || c > '9') c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return r; }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int[] X = new int[n + 1];
        for (int i = 0; i < n; i++) X[i + 1] = X[i] ^ ni();
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < q; k++) {
            int l = ni(), r = ni();
            sb.append(X[r + 1] ^ X[l]).append('\n');
        }
        System.out.print(sb);
    }
}
