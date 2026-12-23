import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int k = Integer.parseInt(br.readLine().trim());
        String[] w = new String[k];
        for (int i = 0; i < k; i++) w[i] = br.readLine().trim();
        boolean[] present = new boolean[26];
        boolean[][] adj = new boolean[26][26];
        boolean bad = false;
        for (String s : w) for (int j = 0; j < s.length(); j++) present[s.charAt(j) - 'a'] = true;
        for (int i = 0; i + 1 < k; i++) {
            String a = w[i], b = w[i + 1];
            int len = Math.min(a.length(), b.length()), j = 0;
            while (j < len && a.charAt(j) == b.charAt(j)) j++;
            if (j < len) adj[a.charAt(j) - 'a'][b.charAt(j) - 'a'] = true; // the first difference
            else if (a.length() > b.length()) bad = true; // "abc" before "ab"
        }
        int[] ind = new int[26];
        for (int x = 0; x < 26; x++) for (int y = 0; y < 26; y++) if (adj[x][y]) ind[y]++;
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        int total = 0;
        for (int x = 0; x < 26; x++) if (present[x]) {
            total++;
            if (ind[x] == 0) pq.add(x);
        }
        StringBuilder out = new StringBuilder();
        while (!pq.isEmpty()) {
            int x = pq.poll();
            out.append((char) ('a' + x));
            for (int y = 0; y < 26; y++) if (adj[x][y] && --ind[y] == 0) pq.add(y);
        }
        System.out.println(bad || out.length() < total ? "IMPOSSIBLE" : out.toString());
    }
}
