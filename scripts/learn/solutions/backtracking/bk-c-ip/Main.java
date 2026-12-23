import java.util.*;

public class Main {
    static String s;
    static String[] parts = new String[4];
    static List<String> res = new ArrayList<>();

    static boolean ok(String p) {
        return p.length() >= 1 && p.length() <= 3 && (p.equals("0") || p.charAt(0) != '0') && Integer.parseInt(p) <= 255;
    }

    static void go(int i, int k) {
        if (k == 4) {
            if (i == s.length()) res.add(String.join(".", parts));
            return;
        }
        for (int len = 1; len <= 3 && i + len <= s.length(); len++) {
            String p = s.substring(i, i + len);
            if (!ok(p)) continue;                 // refuse a bad part at once
            parts[k] = p;
            go(i + len, k + 1);
        }
    }

    public static void main(String[] args) {
        s = new Scanner(System.in).next();
        if (s.length() <= 12) go(0, 0);
        Collections.sort(res);
        if (res.isEmpty()) { System.out.println(0); return; }
        StringBuilder sb = new StringBuilder();
        sb.append(res.size()).append('\n');
        for (String r : res) sb.append(r).append('\n');
        System.out.print(sb);
    }
}
