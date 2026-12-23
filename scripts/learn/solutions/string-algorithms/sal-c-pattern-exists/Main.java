import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] in = new String(System.in.readAllBytes()).trim().split("\\s+");
        String text = in[0];
        int k = Integer.parseInt(in[1]);
        int total = 1;
        for (int p = 0; p < k; p++) total += in[2 + p].length();
        int[][] go = new int[total][26];
        for (int[] row : go) Arrays.fill(row, -1);
        int m = 1;
        int[] term = new int[k], len = new int[k];
        for (int p = 0; p < k; p++) {
            String w = in[2 + p];
            len[p] = w.length();
            int u = 0;
            for (int i = 0; i < w.length(); i++) {
                int c = w.charAt(i) - 'a';
                if (go[u][c] < 0) go[u][c] = m++;
                u = go[u][c];
            }
            term[p] = u;   // node where pattern p ends
        }
        int[] fail = new int[m], order = new int[m];   // order: BFS order (by depth)
        int head = 0, tail = 0;
        for (int c = 0; c < 26; c++) {
            if (go[0][c] < 0) go[0][c] = 0;
            else order[tail++] = go[0][c];
        }
        while (head < tail) {
            int u = order[head++];
            for (int c = 0; c < 26; c++) {
                int v = go[u][c];
                if (v < 0) go[u][c] = go[fail[u]][c];   // missing edge: borrow the fallback's move
                else { fail[v] = go[fail[u]][c]; order[tail++] = v; }
            }
        }
        int nodes = tail;   // order[0 .. tail-1] are all nodes except the root
        long[] cnt = new long[m];
        for (int i = 0, u = 0; i < text.length(); i++) {
            u = go[u][text.charAt(i) - 'a'];
            cnt[u]++;   // one visit per text position
        }
        for (int i = nodes - 1; i >= 0; i--) cnt[fail[order[i]]] += cnt[order[i]];   // deepest first
        StringBuilder sb = new StringBuilder();
        for (int p = 0; p < k; p++) sb.append(cnt[term[p]] > 0 ? "YES\n" : "NO\n");
        System.out.print(sb);
    }
}
