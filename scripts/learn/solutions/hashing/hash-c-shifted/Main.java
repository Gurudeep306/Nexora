import java.io.*;
import java.util.*;

public class Main {
    static String keyOf(String w) {
        char[] k = w.toCharArray();
        int d = k[0] - 'a';
        for (int i = 0; i < k.length; i++) k[i] = (char) ('a' + (k[i] - 'a' - d + 26) % 26);
        return new String(k);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        HashMap<String, List<String>> g = new HashMap<>();
        for (int i = 0; i < n; i++) {
            String w = st.nextToken();
            g.computeIfAbsent(keyOf(w), x -> new ArrayList<>()).add(w);
        }
        List<List<String>> groups = new ArrayList<>(g.values());
        for (List<String> v : groups) Collections.sort(v);
        groups.sort((a, b) -> {
            for (int i = 0; i < Math.min(a.size(), b.size()); i++) {
                int c = a.get(i).compareTo(b.get(i));
                if (c != 0) return c;
            }
            return Integer.compare(a.size(), b.size());
        });
        StringBuilder sb = new StringBuilder().append(groups.size()).append('\n');
        for (List<String> v : groups) sb.append(String.join(" ", v)).append('\n');
        System.out.print(sb);
    }
}
