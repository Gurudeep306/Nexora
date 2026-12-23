import java.io.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static int ni() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); int r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }

    public static void main(String[] args) throws IOException {
        int n = ni(), v = ni();
        int[] a = new int[n];
        int w = 0;
        for (int r = 0; r < n; r++) { int x = ni(); a[r] = x; if (x != v) a[w++] = x; }
        StringBuilder sb = new StringBuilder();
        sb.append(w).append('\n');
        for (int i = 0; i < w; i++) { if (i > 0) sb.append(' '); sb.append(a[i]); }
        System.out.println(w > 0 ? sb.toString() : String.valueOf(w));
    }
}
