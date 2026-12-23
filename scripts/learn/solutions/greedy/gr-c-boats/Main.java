import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long L = nl();
        long[] w = new long[n];
        for (int k = 0; k < n; k++) w[k] = nl();
        Arrays.sort(w);
        int i = 0, j = n - 1, boats = 0;
        while (i <= j) {
            if (w[i] + w[j] <= L) i++;  // the lightest rides along
            j--;                        // the heaviest always leaves now
            boats++;
        }
        System.out.println(boats);
    }
}
