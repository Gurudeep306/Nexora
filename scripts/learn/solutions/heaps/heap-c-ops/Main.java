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

    static long[] h = new long[16];
    static int size = 0;

    static void push(long x) {
        if (size == h.length) h = Arrays.copyOf(h, 2 * size);
        int i = size++;
        h[i] = x;
        while (i > 0 && h[(i - 1) / 2] > h[i]) {
            int p = (i - 1) / 2;
            long t = h[i]; h[i] = h[p]; h[p] = t;
            i = p;
        }
    }

    static long pop() {
        long top = h[0];
        h[0] = h[--size];
        int i = 0;
        while (true) {
            int c = 2 * i + 1;
            if (c >= size) break;
            if (c + 1 < size && h[c + 1] < h[c]) c++;   // the smaller child
            if (h[i] <= h[c]) break;
            long t = h[i]; h[i] = h[c]; h[c] = t;
            i = c;
        }
        return top;
    }

    public static void main(String[] args) throws IOException {
        int q = nextInt();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = next();
            if (op.equals("push")) push(nextLong());
            else if (op.equals("pop")) sb.append(size == 0 ? "EMPTY" : String.valueOf(pop())).append('\n');
            else if (op.equals("top")) sb.append(size == 0 ? "EMPTY" : String.valueOf(h[0])).append('\n');
            else sb.append(size).append('\n');
        }
        System.out.print(sb);
    }
}
