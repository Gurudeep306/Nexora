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
    static List<String> got = new ArrayList<>();
    static StringBuilder path = new StringBuilder();

    static void dfs(int node) {
        if (got.size() == 3) return;
        if (isEnd[node]) got.add(path.toString());
        for (int c = 0; c < 26 && got.size() < 3; c++)
            if (nxt[node * 26 + c] != 0) {
                path.append((char) ('a' + c));
                dfs(nxt[node * 26 + c]);
                path.setLength(path.length() - 1);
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
        String w = next();
        StringBuilder out = new StringBuilder();
        int cur = 0;                                // -1 once the typed text has no node
        for (int i = 0; i < w.length(); i++) {
            if (cur >= 0) { int c = nxt[cur * 26 + w.charAt(i) - 'a']; cur = c != 0 ? c : -1; }
            if (cur < 0) { out.append("-\n"); continue; }
            got.clear();
            path.setLength(0);
            path.append(w, 0, i + 1);
            dfs(cur);
            out.append(String.join(" ", got)).append('\n');
        }
        System.out.print(out);
    }
}
