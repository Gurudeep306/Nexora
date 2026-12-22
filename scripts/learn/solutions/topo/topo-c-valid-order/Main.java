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

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m];
        for (int i = 0; i < m; i++) {
            eu[i] = ni();
            ev[i] = ni();
        }
        int[] pos = new int[n + 1];
        for (int i = 0; i < n; i++) pos[ni()] = i; // where task x sits
        boolean ok = true;
        for (int i = 0; i < m; i++) if (pos[eu[i]] >= pos[ev[i]]) ok = false; // backwards arrow
        System.out.println(ok ? "YES" : "NO");
    }
}
