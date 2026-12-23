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
    static int[] parent;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int R = ni(), C = ni(), k = ni();
        parent = new int[R * C];
        for (int i = 0; i < R * C; i++) parent[i] = i;
        boolean[] land = new boolean[R * C];
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        int count = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < k; i++) {
            int r = ni() - 1, c = ni() - 1, x = r * C + c;
            if (!land[x]) {
                land[x] = true;
                count++;  // a new island of one cell
                for (int d = 0; d < 4; d++) {
                    int rr = r + dr[d], cc = c + dc[d];
                    if (rr < 0 || rr >= R || cc < 0 || cc >= C || !land[rr * C + cc]) continue;
                    int a = find(x), b = find(rr * C + cc);
                    if (a != b) { parent[a] = b; count--; }  // two islands become one
                }
            }
            if (i > 0) sb.append(' ');
            sb.append(count);
        }
        System.out.println(sb);
    }
}
