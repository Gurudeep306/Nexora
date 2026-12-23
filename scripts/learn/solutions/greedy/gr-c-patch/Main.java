import java.io.*;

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
        long N = nl();
        long[] a = new long[n];
        for (int k = 0; k < n; k++) a[k] = nl();
        long miss = 1; int i = 0, patches = 0;       // 1 … miss − 1 are payable
        while (miss <= N) {
            if (i < n && a[i] <= miss) miss += a[i++];
            else { miss += miss; patches++; }        // add a coin worth miss
        }
        System.out.println(patches);
    }
}
