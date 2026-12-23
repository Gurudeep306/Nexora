import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }
    static int n, cnt = 0, len = 0;
    static int[] a, cur;
    static boolean[] used;
    static StringBuilder out = new StringBuilder();

    static void go() {
        if (len == n) {
            for (int i = 0; i < n; i++) { if (i > 0) out.append(' '); out.append(cur[i]); }
            out.append('\n'); cnt++; return;
        }
        for (int i = 0; i < n; i++) {
            if (used[i]) continue;
            if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;   // copies in order
            used[i] = true; cur[len++] = a[i];
            go();
            len--; used[i] = false;
        }
    }

    public static void main(String[] args) throws IOException {
        n = ni(); a = new int[n]; cur = new int[n]; used = new boolean[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        go();
        System.out.print(cnt + "\n" + out);
    }
}
