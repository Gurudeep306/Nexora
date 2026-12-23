import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in);
        ArrayDeque<Long> d = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            long x = next(in);
            if (!d.isEmpty() && x < d.peekFirst()) d.addFirst(x);   // a smaller start: front
            else d.addLast(x);
        }
        StringBuilder sb = new StringBuilder();
        for (long x : d) { if (sb.length() > 0) sb.append(' '); sb.append(x); }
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
