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
        char[][] M = new char[n][n];
        for (char[] row : M) java.util.Arrays.fill(row, '0');
        for (int i = 0; i < m; i++) {
            int u = ni() - 1, v = ni() - 1;
            M[u][v] = M[v][u] = '1'; // undirected: the table is symmetric
        }
        StringBuilder sb = new StringBuilder();
        for (char[] row : M) sb.append(row).append('\n');
        System.out.print(sb);
    }
}
