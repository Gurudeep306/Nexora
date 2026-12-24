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
        long n = nextLong();
        int q = nextInt();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long k = nextLong();
            long p = k > 0 ? (k - 1) / 2 : -1;
            long l = 2 * k + 1 < n ? 2 * k + 1 : -1;
            long r = 2 * k + 2 < n ? 2 * k + 2 : -1;
            int level = 64 - Long.numberOfLeadingZeros(k + 1);   // bit length of k + 1
            sb.append(p).append(' ').append(l).append(' ').append(r).append(' ').append(level).append('\n');
        }
        System.out.print(sb);
    }
}
