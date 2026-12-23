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
        String s = ns();
        int n = s.length();
        int[] below = new int[n], cur = new int[n];             // row i + 1 and row i
        for (int i = n - 1; i >= 0; i--) {
            cur[i] = 0;
            char c = s.charAt(i);
            for (int j = i + 1; j < n; j++)
                cur[j] = c == s.charAt(j) ? (j - 1 >= i + 1 ? below[j - 1] : 0)   // ends already mirror
                                          : 1 + Math.min(below[j], cur[j - 1]);    // give one end a partner
            int[] t = below; below = cur; cur = t;
        }
        System.out.println(below[n - 1]);
    }
}
