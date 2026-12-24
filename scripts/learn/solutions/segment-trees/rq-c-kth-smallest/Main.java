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

    static final int M = 1 << 20;                     // covers values up to 10^6
    static int[] fw = new int[M + 1];

    static void add(int i, int d) { for (; i <= M; i += i & -i) fw[i] += d; }

    public static void main(String[] args) throws IOException {
        int q = nextInt(), total = 0;
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            char op = next().charAt(0);
            int x = nextInt();
            if (op == '+') { add(x, 1); total++; }
            else if (op == '-') { add(x, -1); total--; }
            else if (total < x) out.append("-1\n");
            else {
                int pos = 0, k = x;
                for (int step = M; step > 0; step /= 2)              // Fenwick walk: largest pos with count(pos) < k
                    if (pos + step <= M && fw[pos + step] < k) { pos += step; k -= fw[pos]; }
                out.append(pos + 1).append('\n');
            }
        }
        System.out.print(out);
    }
}
