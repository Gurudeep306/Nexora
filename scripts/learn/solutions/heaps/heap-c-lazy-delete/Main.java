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
        int q = nextInt();
        PriorityQueue<Long> h = new PriorityQueue<>();
        HashMap<Long, Integer> dead = new HashMap<>();   // value -> deletions not yet carried out
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = next();
            if (op.equals("min")) {
                while (!h.isEmpty() && dead.getOrDefault(h.peek(), 0) > 0) {
                    dead.merge(h.poll(), -1, Integer::sum);
                }
                sb.append(h.isEmpty() ? "EMPTY" : String.valueOf(h.peek())).append('\n');
            } else {
                long x = nextLong();
                if (op.equals("add")) h.add(x);
                else dead.merge(x, 1, Integer::sum);
            }
        }
        System.out.print(sb);
    }
}
