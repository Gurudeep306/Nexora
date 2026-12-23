import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in), k = (int) next(in);
        long[] t = new long[n];
        for (int i = 0; i < n; i++) t[i] = next(in);
        long total = 0;
        for (int i = 0; i < n; i++)
            total += i <= k ? Math.min(t[i], t[k]) : Math.min(t[i], t[k] - 1);   // behind k: one round fewer
        System.out.println(total);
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
