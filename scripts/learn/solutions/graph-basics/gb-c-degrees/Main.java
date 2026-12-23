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
        int[] deg = new int[n + 1];
        for (int i = 0; i < m; i++) {
            // each edge adds one to both of its ends
            deg[ni()]++;
            deg[ni()]++;
        }
        StringBuilder sb = new StringBuilder();
        for (int x = 1; x <= n; x++) sb.append(deg[x]).append(x == n ? '\n' : ' ');
        System.out.print(sb);
    }
}
