import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in);
        long[] a = new long[n], res = new long[n];
        for (int i = 0; i < n; i++) a[i] = next(in);
        Arrays.sort(a);
        ArrayDeque<Integer> pos = new ArrayDeque<>();
        for (int i = 0; i < n; i++) pos.addLast(i);
        for (long card : a) {
            res[pos.pollFirst()] = card;                  // this position is revealed next
            if (!pos.isEmpty()) pos.addLast(pos.pollFirst());   // next goes to the bottom
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(res[i]); }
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
