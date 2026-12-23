import java.io.*;

public class Main {
    static int[] need = new int[26], win = new int[26];
    static int diff = 0;

    static void change(int c, int d) {                           // only the changed letter can flip
        if (need[c] != win[c]) diff--;
        win[c] += d;
        if (need[c] != win[c]) diff++;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), p = br.readLine().trim();
        int n = s.length(), m = p.length();
        if (m > n) { System.out.println(-1); return; }
        for (int i = 0; i < m; i++) need[p.charAt(i) - 'a']++;
        for (int i = 0; i < m; i++) win[s.charAt(i) - 'a']++;
        for (int c = 0; c < 26; c++) if (need[c] != win[c]) diff++;   // letters whose counts disagree
        StringBuilder sb = new StringBuilder();
        if (diff == 0) sb.append(0);
        for (int i = m; i < n; i++) {
            change(s.charAt(i) - 'a', 1);                        // the new letter enters
            change(s.charAt(i - m) - 'a', -1);                   // the oldest letter leaves
            if (diff == 0) { if (sb.length() > 0) sb.append(' '); sb.append(i - m + 1); }
        }
        System.out.println(sb.length() == 0 ? "-1" : sb);
    }
}
