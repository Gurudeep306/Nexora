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

    static int R, C;
    static char[][] g;
    static String[] words;
    static int[] nxt = new int[26 * 300005], wordAt = new int[300005], kids = new int[300005];
    static List<String> found = new ArrayList<>();

    static void dfs(int r, int c, int node) {
        if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] == '#') return;
        int ch = g[r][c] - 'a';
        int child = nxt[node * 26 + ch];
        if (child == 0) return;                     // no word continues this path
        if (wordAt[child] >= 0) { found.add(words[wordAt[child]]); wordAt[child] = -1; }
        g[r][c] = '#';
        dfs(r + 1, c, child); dfs(r - 1, c, child); dfs(r, c + 1, child); dfs(r, c - 1, child);
        g[r][c] = (char) ('a' + ch);
        if (kids[child] == 0 && wordAt[child] < 0) { nxt[node * 26 + ch] = 0; kids[node]--; }   // prune
    }

    public static void main(String[] args) throws IOException {
        R = nextInt();
        C = nextInt();
        g = new char[R][];
        for (int r = 0; r < R; r++) g[r] = next().toCharArray();
        int n = nextInt(), size = 1;
        words = new String[n];
        Arrays.fill(wordAt, -1);
        for (int i = 0; i < n; i++) {
            words[i] = next();
            int cur = 0;
            for (int k = 0; k < words[i].length(); k++) {
                int c = words[i].charAt(k) - 'a';
                if (nxt[cur * 26 + c] == 0) { nxt[cur * 26 + c] = size++; kids[cur]++; }
                cur = nxt[cur * 26 + c];
            }
            wordAt[cur] = i;
        }
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) dfs(r, c, 0);
        Collections.sort(found);
        StringBuilder out = new StringBuilder();
        for (String w : found) out.append(w).append('\n');
        System.out.print(found.isEmpty() ? "-\n" : out.toString());
    }
}
