import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int k = Integer.parseInt(br.readLine().trim());
        String s = br.readLine().trim();
        int n = s.length(), distinct = 0, good = 0;
        int[] cnt = new int[26];
        for (int r = 0; r < n; r++) {
            if (cnt[s.charAt(r) - 'a']++ == 0) distinct++;
            if (r >= k && --cnt[s.charAt(r - k) - 'a'] == 0) distinct--;
            if (r >= k - 1 && distinct == k) good++;
        }
        System.out.println(good);
    }
}
