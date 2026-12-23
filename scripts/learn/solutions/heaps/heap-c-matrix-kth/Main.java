import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        long[][] mat = new long[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) mat[i][j] = nextLong();
        // entries {row, column}, ordered by their value
        PriorityQueue<int[]> h = new PriorityQueue<>((x, y) -> Long.compare(mat[x[0]][x[1]], mat[y[0]][y[1]]));
        for (int i = 0; i < n; i++) h.add(new int[]{i, 0});   // one front per row
        for (int t = 1; t < k; t++) {
            int[] e = h.poll();
            if (e[1] + 1 < n) h.add(new int[]{e[0], e[1] + 1});
        }
        int[] top = h.peek();
        System.out.println(mat[top[0]][top[1]]);
    }
}
