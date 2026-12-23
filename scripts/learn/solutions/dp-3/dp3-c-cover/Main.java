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
        int[] in = new int[n], out = new int[n];      // guard at u / no guard at u
        Arrays.fill(in, 1);
        for (int i = n - 1; i > 0; i--) {
            int u = order[i], p = par[u];
            in[p] += Math.min(in[u], out[u]);         // p watches the path to u
            out[p] += in[u];                          // u must watch it
        }
        System.out.println(Math.min(in[0], out[0]));
    }
}
