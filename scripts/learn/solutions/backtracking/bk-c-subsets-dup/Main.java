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
    static StringBuilder out = new StringBuilder();

    static void go(int start) {
        if (len > 0) {
            for (int i = 0; i < len; i++) { if (i > 0) out.append(' '); out.append(cur[i]); }
            out.append('\n'); cnt++;
        }
        for (int i = start; i < n; i++) {
            if (i > start && a[i] == a[i - 1]) continue;  // same value at this level
            cur[len++] = a[i];
            go(i + 1);
            len--;
        }
    }

    public static void main(String[] args) throws IOException {
        n = ni(); a = new int[n]; cur = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        go(0);
        System.out.print(cnt + "\n" + out);
    }
}
