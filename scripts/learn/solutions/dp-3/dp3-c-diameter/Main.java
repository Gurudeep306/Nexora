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
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] par = new int[n], head = new int[n], next = new int[n];
        Arrays.fill(head, -1);
        for (int i = 1; i < n; i++) { par[i] = ni() - 1; next[i] = head[par[i]]; head[par[i]] = i; }
        int[] order = new int[n];
        int len = 1;
        for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = next[c]) order[len++] = c;
        int[] a = new int[n], b = new int[n];         // the two longest chains down from each node
        int best = 0;
        for (int i = n - 1; i >= 0; i--) {
            int u = order[i];
            best = Math.max(best, a[u] + b[u]);       // the path that turns at u
            if (u > 0) {
                int p = par[u], x = a[u] + 1;
                if (x > a[p]) { b[p] = a[p]; a[p] = x; }
                else if (x > b[p]) b[p] = x;
            }
        }
        System.out.println(best);
    }
}
