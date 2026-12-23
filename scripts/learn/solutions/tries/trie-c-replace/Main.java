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

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), size = 1;
        int[] nxt = new int[26 * 200005];
        boolean[] isEnd = new boolean[200005];
        for (int i = 0; i < n; i++) {
            String w = next();
            int cur = 0;
            for (int k = 0; k < w.length(); k++) {
                int c = w.charAt(k) - 'a';
                if (nxt[cur * 26 + c] == 0) nxt[cur * 26 + c] = size++;
                cur = nxt[cur * 26 + c];
            }
            isEnd[cur] = true;
        }
        StringBuilder out = new StringBuilder();
        for (int j = 0; j < m; j++) {
            String w = next();
            int keep = w.length(), cur = 0;
            for (int i = 0; i < w.length(); i++) {
                cur = nxt[cur * 26 + w.charAt(i) - 'a'];
                if (cur == 0) break;                // no root continues: keep the word
                if (isEnd[cur]) { keep = i + 1; break; }   // the shortest root
            }
            if (j > 0) out.append(' ');
            out.append(w, 0, keep);
        }
        System.out.println(out);
    }
}
