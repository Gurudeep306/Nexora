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
        int k = nextInt();
        long[][] L = new long[k][];
        for (int i = 0; i < k; i++) {
            L[i] = new long[nextInt()];
            for (int j = 0; j < L[i].length; j++) L[i][j] = nextLong();
        }
        // entries {list, position}, ordered by the value they point at
        PriorityQueue<int[]> h = new PriorityQueue<>((x, y) -> Long.compare(L[x[0]][x[1]], L[y[0]][y[1]]));
        for (int i = 0; i < k; i++) if (L[i].length > 0) h.add(new int[]{i, 0});
        StringBuilder sb = new StringBuilder();
        while (!h.isEmpty()) {
            int[] e = h.poll();
            if (sb.length() > 0) sb.append(' ');
            sb.append(L[e[0]][e[1]]);
            if (e[1] + 1 < L[e[0]].length) h.add(new int[]{e[0], e[1] + 1});   // the same list moves on
        }
        System.out.println(sb);
    }
}
