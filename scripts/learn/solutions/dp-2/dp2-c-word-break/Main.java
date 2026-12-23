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
        int k = ni();
        java.util.HashSet<String> dict = new java.util.HashSet<>();
        java.util.TreeSet<Integer> lens = new java.util.TreeSet<>();
        for (int i = 0; i < k; i++) { String w = ns(); dict.add(w); lens.add(w.length()); }
        int n = s.length();
        boolean[] can = new boolean[n + 1];
        can[0] = true;                                         // empty prefix
        for (int j = 1; j <= n; j++)
            for (int L : lens) {
                if (L > j) break;
                if (can[j - L] && dict.contains(s.substring(j - L, j))) { can[j] = true; break; }   // last word
            }
        System.out.println(can[n] ? "YES" : "NO");
    }
}
