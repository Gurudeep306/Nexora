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
        PriorityQueue<Long> h = new PriorityQueue<>();
        for (int i = 0; i < n; i++) h.add(nextLong());
        while (k-- > 0) h.add(-h.poll());                // always flip the smallest value
        long sum = 0;
        for (long v : h) sum += v;
        System.out.println(sum);
    }
}
