import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in);
        long[] t = new long[n];
        for (int i = 0; i < n; i++) t[i] = next(in);
        int head = 0;                                  // the queue is t[head .. i]
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            while (t[head] < t[i] - 3000) head++;      // too old: leaves from the front
            if (i > 0) sb.append(' ');
            sb.append(i - head + 1);
        }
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
