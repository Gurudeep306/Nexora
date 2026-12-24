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

    static int[] nxt = new int[26 * 200005], cnt = new int[200005], pass = new int[200005];
    static int size = 1;

    static int walk(String s) {                     // the node for s, or 0 if it does not exist
        int cur = 0;
        for (int k = 0; k < s.length(); k++) if ((cur = nxt[cur * 26 + s.charAt(k) - 'a']) == 0) return 0;
        return cur;
    }

    static void change(String s, int d) {           // add d along the path (nodes exist)
        int cur = 0;
        for (int k = 0; k < s.length(); k++) {
            cur = nxt[cur * 26 + s.charAt(k) - 'a'];
            pass[cur] += d;
        }
        cnt[cur] += d;
    }

    public static void main(String[] args) throws IOException {
        int q = nextInt();
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            String op = next(), w = next();
            if (op.equals("add")) {
                int cur = 0;
                for (int k = 0; k < w.length(); k++) {
                    int c = w.charAt(k) - 'a';
                    if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                    cur = nxt[cur * 26 + c];
                }
                change(w, 1);
            } else if (op.equals("del")) {
                int node = walk(w);
                if (node != 0 && cnt[node] > 0) change(w, -1);
            } else {
                int node = walk(w);
                out.append(node == 0 ? 0 : op.equals("has") ? cnt[node] : pass[node]).append('\n');
            }
        }
        System.out.print(out);
    }
}
