import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in), k = (int) next(in);
        ArrayDeque<Long> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) q.addLast(next(in));
        ArrayDeque<Long> st = new ArrayDeque<>();
        for (int i = 0; i < k; i++) st.push(q.pollFirst());              // 1. first k onto the stack
        while (!st.isEmpty()) q.addLast(st.pop());                       // 2. back into the queue, reversed
        for (int i = 0; i < n - k; i++) q.addLast(q.pollFirst());        // 3. the rest goes behind them
        StringBuilder sb = new StringBuilder();
        for (long x : q) { if (sb.length() > 0) sb.append(' '); sb.append(x); }
        System.out.println(sb);
    }

    static long next(DataInputStream in) throws IOException {
        int c = in.read();
        while (c != '-' && (c < '0' || c > '9')) c = in.read();
        boolean neg = c == '-';
        if (neg) c = in.read();
        long r = 0;
        while (c >= '0' && c <= '9') { r = r * 10 + (c - '0'); c = in.read(); }
        return neg ? -r : r;
    }
}
