import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    static int R, C;
    static int[] h;

    // every cell reachable from the coast by stepping to equal or higher neighbours
    static boolean[] climb(int[] starts, int ns) {
        boolean[] ok = new boolean[R * C];
        int[] st = new int[R * C];
        int top = 0;
        for (int i = 0; i < ns; i++)
            if (!ok[starts[i]]) { ok[starts[i]] = true; st[top++] = starts[i]; }
        while (top > 0) {
            int u = st[--top], r = u / C, c = u % C;
            int[] nb = new int[4];
            int k = 0;
            if (r > 0) nb[k++] = u - C;
            if (r < R - 1) nb[k++] = u + C;
            if (c > 0) nb[k++] = u - 1;
            if (c < C - 1) nb[k++] = u + 1;
            for (int j = 0; j < k; j++)
                if (!ok[nb[j]] && h[nb[j]] >= h[u]) { ok[nb[j]] = true; st[top++] = nb[j]; }
        }
        return ok;
    }

    public static void main(String[] args) throws IOException {
        R = ni();
        C = ni();
        h = new int[R * C];
        for (int i = 0; i < R * C; i++) h[i] = ni();
        int[] ws = new int[R + C], es = new int[R + C];
        int nw = 0, ne = 0;
        for (int c = 0; c < C; c++) { ws[nw++] = c; es[ne++] = (R - 1) * C + c; }
        for (int r = 0; r < R; r++) { ws[nw++] = r * C; es[ne++] = r * C + C - 1; }
        boolean[] west = climb(ws, nw), east = climb(es, ne);
        int count = 0;
        for (int i = 0; i < R * C; i++) if (west[i] && east[i]) count++;
        System.out.println(count);
    }
}
