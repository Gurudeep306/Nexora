import java.io.*;

public class Main {
    static int max26(int[] c) { int m = 0; for (int x : c) if (x > m) m = x; return m; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int k = Integer.parseInt(br.readLine().trim());
        String s = br.readLine().trim();
        int[] cnt = new int[26];
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            cnt[s.charAt(r) - 'A']++;
            while (r - l + 1 - max26(cnt) > k) cnt[s.charAt(l++) - 'A']--;
            best = Math.max(best, r - l + 1);
        }
        System.out.println(best);
    }
}
