import java.util.*;

public class Main {
    static String s;
    static int n;
    static Set<String> dict = new HashSet<>();
    static boolean[] can;
    static List<String> res = new ArrayList<>();
    static Deque<String> parts = new ArrayDeque<>();

    static void go(int i) {
        if (i == n) { res.add(String.join(" ", parts)); return; }
        for (int j = i + 1; j <= n; j++) {
            String w = s.substring(i, j);
            if (!can[j] || !dict.contains(w)) continue;   // only steps that can finish
            parts.addLast(w);
            go(j);
            parts.removeLast();
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        s = sc.next();
        int m = sc.nextInt();
        for (int i = 0; i < m; i++) dict.add(sc.next());
        n = s.length();
        can = new boolean[n + 1];
        can[n] = true;
        for (int i = n - 1; i >= 0; i--)
            for (int j = i + 1; j <= n && !can[i]; j++)
                if (can[j] && dict.contains(s.substring(i, j))) can[i] = true;
        go(0);
        Collections.sort(res);
        if (res.isEmpty()) { System.out.println(0); return; }
        StringBuilder sb = new StringBuilder();
        sb.append(res.size()).append('\n');
        for (String r : res) sb.append(r).append('\n');
        System.out.print(sb);
    }
}
