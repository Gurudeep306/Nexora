import java.io.*;
import java.util.*;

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

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m];
        int[] start = new int[n + 2];
        for (int i = 0; i < m; i++) {
            eu[i] = ni();
            ev[i] = ni();
            start[eu[i] + 1]++;
        }
        for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
        int[] fill = start.clone();
        int[] nb = new int[2 * m];
        for (int i = 0; i < m; i++) {
            nb[fill[eu[i]]++] = ev[i];
        }
        for (int u = 1; u <= n; u++) Arrays.sort(nb, start[u], start[u + 1]);
        byte[] color = new byte[n + 1]; // 0 white, 1 grey, 2 black
        int[] stNode = new int[n + 1], stIdx = new int[n + 1];
        long back = 0;
        for (int r = 1; r <= n; r++) {
            if (color[r] != 0) continue;
            color[r] = 1;
            int sp = 0;
            stNode[0] = r;
            stIdx[0] = start[r];
            while (sp >= 0) {
                int u = stNode[sp];
                if (stIdx[sp] < start[u + 1]) {
                    int v = nb[stIdx[sp]++];
                    if (color[v] == 0) {
                        color[v] = 1;
                        sp++;
                        stNode[sp] = v;
                        stIdx[sp] = start[v];
                    } else if (color[v] == 1) {
                        back++; // v is on the current path: a cycle closes
                    }
                } else {
                    color[u] = 2;
                    sp--;
                }
            }
        }
        System.out.println(back);
    }
}
