import java.io.*;

public class Main {
    static int[] need = new int[26], have = new int[26];
    static int ok = 0;

    static void change(int c, int d) {
        if (have[c] == need[c]) ok--;
        have[c] += d;
        if (have[c] == need[c]) ok++;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), p = br.readLine().trim();
        int n = s.length(), m = p.length();
        for (int i = 0; i < m; i++) need[p.charAt(i) - 'a']++;
        for (int c = 0; c < 26; c++) if (need[c] == 0) ok++;
        StringBuilder vals = new StringBuilder();
        int cnt = 0;
        for (int r = 0; r < n; r++) {
            change(s.charAt(r) - 'a', 1);
            if (r >= m) change(s.charAt(r - m) - 'a', -1);
            if (r >= m - 1 && ok == 26) {
                if (cnt++ > 0) vals.append(' ');
                vals.append(r - m + 1);
            }
        }
        System.out.println(cnt > 0 ? cnt + "\n" + vals : "0");
    }
}
