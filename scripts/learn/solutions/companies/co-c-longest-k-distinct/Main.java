import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int k = Integer.parseInt(br.readLine().trim());
        int[] cnt = new int[26];
        int distinct = 0, left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            if (cnt[s.charAt(right) - 'a']++ == 0) distinct++;       // a new letter enters
            while (distinct > k)                                     // too many: shrink from the left
                if (--cnt[s.charAt(left++) - 'a'] == 0) distinct--;
            best = Math.max(best, right - left + 1);
        }
        System.out.println(best);
    }
}
