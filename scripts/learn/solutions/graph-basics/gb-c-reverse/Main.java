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
            start[ev[i] + 1]++;
        }
        for (int v = 1; v <= n + 1; v++) start[v] += start[v - 1];
        int[] fill = start.clone();
        int[] rev = new int[m];
        for (int i = 0; i < m; i++) rev[fill[ev[i]]++] = eu[i]; // u -> v becomes v -> u
        StringBuilder sb = new StringBuilder();
        for (int v = 1; v <= n; v++) {
            Arrays.sort(rev, start[v], start[v + 1]);
            sb.append(start[v + 1] - start[v]);
            for (int k = start[v]; k < start[v + 1]; k++) sb.append(' ').append(rev[k]);
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
