import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        int k = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); k = Math.max(k, a[i]); }
        int[] start = new int[k + 2], out = new int[n];
        for (int x : a) start[x + 1]++;
        for (int v = 1; v <= k + 1; v++) start[v] += start[v - 1];
        for (int i = 0; i < n; i++) out[start[a[i]]++] = i + 1;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(out[i]); }
        System.out.println(sb);
    }
}
