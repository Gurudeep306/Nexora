import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        HashMap<String, List<String>> groups = new HashMap<>();   // sorted letters -> words
        for (int i = 0; i < n; i++) {
            String w = br.readLine().trim();
            char[] k = w.toCharArray();
            Arrays.sort(k);
            groups.computeIfAbsent(new String(k), x -> new ArrayList<>()).add(w);
        }
        List<List<String>> gs = new ArrayList<>();
        for (List<String> g : groups.values()) { Collections.sort(g); gs.add(g); }
        gs.sort((x, y) -> {                                     // by first word (then the rest)
            for (int i = 0; i < Math.min(x.size(), y.size()); i++) {
                int c = x.get(i).compareTo(y.get(i));
                if (c != 0) return c;
            }
            return Integer.compare(x.size(), y.size());
        });
        StringBuilder sb = new StringBuilder().append(gs.size()).append('\n');
        for (List<String> g : gs) sb.append(String.join(" ", g)).append('\n');
        System.out.print(sb);
    }
}
