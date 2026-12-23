import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = s.length(), kinds = 0;
        int[] cnt = new int[26], seen = new int[26];
        for (int i = 0; i < n; i++) if (seen[s.charAt(i) - 'a']++ == 0) kinds++;
        int have = 0, l = 0, best = n;
        for (int r = 0; r < n; r++) {
            if (cnt[s.charAt(r) - 'a']++ == 0) have++;
            while (have == kinds) {
                best = Math.min(best, r - l + 1);
                if (--cnt[s.charAt(l++) - 'a'] == 0) have--;
            }
        }
        System.out.println(best);
    }
}
