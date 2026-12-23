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
    static int[] a, cur = new int[64];
    static int len = 0, cnt = 0;
    static StringBuilder out = new StringBuilder();

    static void go(int start, int left) {
        if (left == 0) {
            for (int i = 0; i < len; i++) { if (i > 0) out.append(' '); out.append(cur[i]); }
            out.append('\n'); cnt++; return;
        }
        for (int i = start; i < a.length; i++) {
            if (a[i] > left) break;                       // sorted: the rest are bigger
            if (i > start && a[i] == a[i - 1]) continue;  // same value at this level
            cur[len++] = a[i];
            go(i + 1, left - a[i]);                       // each position once
            len--;
        }
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), T = ni();
        a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        go(0, T);
        System.out.print(cnt == 0 ? "0\n" : cnt + "\n" + out);
    }
}
