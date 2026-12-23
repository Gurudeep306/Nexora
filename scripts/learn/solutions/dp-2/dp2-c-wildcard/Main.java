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
        String p = ns(), t = ns();
        int m = t.length();
        boolean[] prev = new boolean[m + 1], cur = new boolean[m + 1];
        prev[0] = true;                                       // empty matches empty
        for (int i = 0; i < p.length(); i++) {
            char c = p.charAt(i);
            cur[0] = prev[0] && c == '*';                     // stars may match nothing
            for (int j = 1; j <= m; j++) {
                if (c == '*') cur[j] = prev[j] || cur[j - 1];        // empty run, or eat t[j]
                else cur[j] = (c == '?' || c == t.charAt(j - 1)) && prev[j - 1];
            }
            boolean[] x = prev; prev = cur; cur = x;
        }
        System.out.println(prev[m] ? "YES" : "NO");
    }
}
