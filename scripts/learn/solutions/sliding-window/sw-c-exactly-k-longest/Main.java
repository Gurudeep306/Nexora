import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int k = Integer.parseInt(br.readLine().trim());
        String s = br.readLine().trim();
        int[] cnt = new int[26];
        int distinct = 0, l = 0, best = -1;
        for (int r = 0; r < s.length(); r++) {
            if (cnt[s.charAt(r) - 'a']++ == 0) distinct++;
            while (distinct > k) if (--cnt[s.charAt(l++) - 'a'] == 0) distinct--;
            if (distinct == k) best = Math.max(best, r - l + 1);
        }
        System.out.println(best);
    }
}
