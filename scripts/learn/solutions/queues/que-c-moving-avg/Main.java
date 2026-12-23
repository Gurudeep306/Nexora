import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in), k = (int) next(in);
        long[] buf = new long[k];               // circular buffer holding the window
        int head = 0, size = 0;
        long tot = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            long x = next(in);
            if (size == k) {                    // the oldest leaves
                tot -= buf[head];
                head = (head + 1) % k;
                size--;
            }
            buf[(head + size++) % k] = x;
            tot += x;
            if (i > 0) sb.append(' ');
            sb.append(Math.floorDiv(tot, (long) size));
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
