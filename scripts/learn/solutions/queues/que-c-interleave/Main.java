import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in);
        ArrayDeque<Long> q = new ArrayDeque<>(), first = new ArrayDeque<>();
        for (int i = 0; i < n; i++) q.addLast(next(in));
        for (int i = 0; i < n / 2; i++) first.addLast(q.pollFirst());     // first half waits apart
        for (int i = 0; i < n / 2; i++) {
            q.addLast(first.pollFirst());           // a_i to the back
            q.addLast(q.pollFirst());               // then b_i to the back
        }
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
