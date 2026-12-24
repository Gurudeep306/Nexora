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
        PriorityQueue<int[]> h = new PriorityQueue<>((x, y) -> Long.compare(L[x[0]][x[1]], L[y[0]][y[1]]));
        long hi = Long.MIN_VALUE;
        for (int i = 0; i < k; i++) { h.add(new int[]{i, 0}); hi = Math.max(hi, L[i][0]); }
        long bl = 0, bh = 0;
        boolean have = false;
        while (true) {
            int[] e = h.poll();
            long lo = L[e[0]][e[1]];
            if (!have || hi - lo < bh - bl || (hi - lo == bh - bl && lo < bl)) { bl = lo; bh = hi; have = true; }
            if (e[1] + 1 == L[e[0]].length) break;       // the bottom cannot rise any more
            h.add(new int[]{e[0], e[1] + 1});
            hi = Math.max(hi, L[e[0]][e[1] + 1]);
        }
        System.out.println(bl + " " + bh);
    }
}
