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
        int[] d1 = new int[n], d2 = new int[n], via = new int[n], up = new int[n];
        Arrays.fill(via, -1);
        for (int i = n - 1; i > 0; i--) {             // the two longest chains down
            int u = order[i], p = par[u], h = d1[u] + 1;
            if (h > d1[p]) { d2[p] = d1[p]; d1[p] = h; via[p] = u; }
            else if (h > d2[p]) d2[p] = h;
        }
        for (int i = 1; i < n; i++) {                 // the longest path that starts upward
            int c = order[i], p = par[c];
            int other = via[p] == c ? d2[p] : d1[p];  // p's best chain that avoids c
            up[c] = 1 + Math.max(up[p], other);
        }
        StringBuilder sb = new StringBuilder();
        for (int u = 0; u < n; u++) { if (u > 0) sb.append(' '); sb.append(Math.max(d1[u], up[u])); }
        System.out.println(sb);
    }
}
