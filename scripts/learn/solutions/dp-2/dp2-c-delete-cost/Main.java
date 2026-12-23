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
        String a = ns(), b = ns();
        int n = a.length(), m = b.length();
        long total = 0;
        for (char c : a.toCharArray()) total += c - 'a' + 1;
        for (char c : b.toCharArray()) total += c - 'a' + 1;
        long[] prev = new long[m + 1], cur = new long[m + 1];
        for (int i = 1; i <= n; i++) {
            char c = a.charAt(i - 1);
            for (int j = 1; j <= m; j++)
                cur[j] = c == b.charAt(j - 1) ? prev[j - 1] + (c - 'a' + 1)   // keep it
                                              : Math.max(prev[j], cur[j - 1]);
            long[] t = prev; prev = cur; cur = t;
        }
        System.out.println(total - 2 * prev[m]);
    }
}
