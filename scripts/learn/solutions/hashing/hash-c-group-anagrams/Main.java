import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        HashMap<String, List<String>> g = new HashMap<>();
        for (int i = 0; i < n; i++) {
            String w = st.nextToken();
            char[] k = w.toCharArray();
            Arrays.sort(k);
            g.computeIfAbsent(new String(k), x -> new ArrayList<>()).add(w);
        }
        List<List<String>> groups = new ArrayList<>(g.values());
        for (List<String> v : groups) Collections.sort(v);
        groups.sort(Main::compareSeq);
        StringBuilder sb = new StringBuilder().append(groups.size()).append('\n');
        for (List<String> v : groups) sb.append(String.join(" ", v)).append('\n');
        System.out.print(sb);
    }

    static int compareSeq(List<String> a, List<String> b) {   // word by word, shorter first on a tie
        for (int i = 0; i < Math.min(a.size(), b.size()); i++) {
            int c = a.get(i).compareTo(b.get(i));
            if (c != 0) return c;
        }
        return Integer.compare(a.size(), b.size());
    }
}
