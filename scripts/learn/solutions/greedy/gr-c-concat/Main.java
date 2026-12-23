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
        String[] a = new String[n];
        for (int i = 0; i < n; i++) a[i] = ns();
        Arrays.sort(a, (x, y) -> (y + x).compareTo(x + y));   // x first if x+y is larger
        StringBuilder sb = new StringBuilder();
        for (String s : a) sb.append(s);
        String r = sb.charAt(0) == '0' ? "0" : sb.toString();  // every number was zero
        System.out.println(r);
    }
}
