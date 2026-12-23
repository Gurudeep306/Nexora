import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    static int[] nxt = new int[26 * 250005];
    static boolean[] isEnd = new boolean[250005];
    static String p;

    static boolean match(int node, int i) {
        if (i == p.length()) return isEnd[node];
        if (p.charAt(i) != '.') {
            int c = nxt[node * 26 + p.charAt(i) - 'a'];
            return c != 0 && match(c, i + 1);
        }
        for (int c = 0; c < 26; c++)                // a dot: try every child
            if (nxt[node * 26 + c] != 0 && match(nxt[node * 26 + c], i + 1)) return true;
        return false;
    }

    public static void main(String[] args) throws IOException {
        int q = nextInt(), size = 1;
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            String op = next();
            p = next();
            if (op.equals("add")) {
                int cur = 0;
                for (int k = 0; k < p.length(); k++) {
                    int c = p.charAt(k) - 'a';
                    if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                    cur = nxt[cur * 26 + c];
                }
                isEnd[cur] = true;
            } else {
                out.append(match(0, 0) ? "YES\n" : "NO\n");
            }
        }
        System.out.print(out);
    }
}
