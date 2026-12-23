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
        String a = ns(), b = ns(), c = ns();
        int n = a.length(), m = b.length(), r = c.length();
        int[][] prev = new int[m + 1][r + 1], cur = new int[m + 1][r + 1];
        for (int i = 1; i <= n; i++) {
            for (int[] row : cur) java.util.Arrays.fill(row, 0);
            for (int j = 1; j <= m; j++)
                for (int k = 1; k <= r; k++)
                    if (a.charAt(i - 1) == b.charAt(j - 1) && b.charAt(j - 1) == c.charAt(k - 1))
                        cur[j][k] = prev[j - 1][k - 1] + 1;                       // all three used
                    else
                        cur[j][k] = Math.max(prev[j][k], Math.max(cur[j - 1][k], cur[j][k - 1])); // drop one
            int[][] t = prev; prev = cur; cur = t;
        }
        System.out.println(prev[m][r]);
    }
}
