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
    static StringBuilder path = new StringBuilder();
    static String best = "";

    static void dfs(int node) {
        if (path.length() > best.length()) best = path.toString();   // strictly deeper only
        for (int c = 0; c < 26; c++) {
            int ch = nxt[node * 26 + c];
            if (ch != 0 && isEnd[ch]) {             // every step must itself be a word
                path.append((char) ('a' + c));
                dfs(ch);
                path.setLength(path.length() - 1);
            }
        }
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), size = 1;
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
        dfs(0);
        System.out.println(best);
    }
}
