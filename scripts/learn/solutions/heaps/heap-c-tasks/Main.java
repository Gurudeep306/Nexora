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

    record Task(long p, String name) {}

    public static void main(String[] args) throws IOException {
        int q = nextInt();
        // highest priority first; equal priorities: the alphabetically first name
        PriorityQueue<Task> h = new PriorityQueue<>((x, y) -> x.p() != y.p() ? Long.compare(y.p(), x.p()) : x.name().compareTo(y.name()));
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = next();
            if (op.equals("add")) {
                String name = next();
                h.add(new Task(nextLong(), name));
            } else sb.append(h.isEmpty() ? "EMPTY" : h.poll().name()).append('\n');
        }
        System.out.print(sb);
    }
}
