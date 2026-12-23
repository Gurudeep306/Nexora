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
        long[] a = new long[n];
        long S = 0;
        for (int i = 0; i < n; i++) { a[i] = nl(); S += a[i]; }
        long[] diff = a.clone();                           // rows of length 1
        for (int len = 2; len <= n; len++)
            for (int i = 0; i + len - 1 < n; i++) {
                int j = i + len - 1;
                // diff[i]: row i..j-1, diff[i + 1]: row i+1..j
                diff[i] = Math.max(a[i] - diff[i + 1], a[j] - diff[i]);   // take left / take right
            }
        System.out.println((S + diff[0]) / 2);
    }
}
