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
        int[] head = new int[n], to = new int[2 * n], cost = new int[2 * n], next = new int[2 * n];
        Arrays.fill(head, -1);
        int ec = 0;
        for (int e = 0; e < n - 1; e++) {
            int a = ni() - 1, b = ni() - 1;
            to[ec] = b; cost[ec] = 0; next[ec] = head[a]; head[a] = ec++;   // along the road: no turn
            to[ec] = a; cost[ec] = 1; next[ec] = head[b]; head[b] = ec++;   // against it: one turn
        }
        int[] par = new int[n], pc = new int[n], order = new int[n];
        boolean[] seen = new boolean[n];
        seen[0] = true;
        int len = 1;
        for (int i = 0; i < len; i++)
            for (int e = head[order[i]]; e != -1; e = next[e])
                if (!seen[to[e]]) { int w = to[e]; seen[w] = true; par[w] = order[i]; pc[w] = cost[e]; order[len++] = w; }
        int[] ans = new int[n];
        for (int i = 1; i < n; i++) ans[0] += pc[i];
        for (int i = 1; i < n; i++) {                 // move the capital from p to c
            int c = order[i];
            ans[c] = ans[par[c]] + (pc[c] == 0 ? 1 : -1);
        }
        int best = Integer.MAX_VALUE;
        for (int x : ans) best = Math.min(best, x);
        StringBuilder sb = new StringBuilder();
        sb.append(best).append('\n');
        boolean first = true;
        for (int i = 0; i < n; i++)
            if (ans[i] == best) { if (!first) sb.append(' '); sb.append(i + 1); first = false; }
        System.out.println(sb);
    }
}
