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

    static int[] nxt = new int[26 * 200005];
    static boolean[] isEnd = new boolean[200005];
    static int size = 1;

    static int walk(String s) {                     // the node for s, or -1
        int cur = 0;
        for (int k = 0; k < s.length(); k++) {
            cur = nxt[cur * 26 + s.charAt(k) - 'a'];
            if (cur == 0) return -1;
        }
        return cur;
    }

    public static void main(String[] args) throws IOException {
        int q = nextInt();
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            String op = next(), w = next();
            if (op.equals("insert")) {
                int cur = 0;
                for (int k = 0; k < w.length(); k++) {
                    int c = w.charAt(k) - 'a';
                    if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                    cur = nxt[cur * 26 + c];
                }
                isEnd[cur] = true;                  // the star
            } else {
                int node = walk(w);
                boolean yes = op.equals("search") ? node >= 0 && isEnd[node] : node >= 0;
                out.append(yes ? "YES\n" : "NO\n");
            }
        }
        System.out.print(out);
    }
}
