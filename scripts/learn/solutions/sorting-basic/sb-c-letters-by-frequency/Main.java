import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int[] cnt = new int[26], first = new int[26];
        Arrays.fill(first, Integer.MAX_VALUE);
        for (int i = 0; i < s.length(); i++) {
            int c = s.charAt(i) - 'a';
            cnt[c]++;
            first[c] = Math.min(first[c], i);
        }
        List<Integer> letters = new ArrayList<>();
        for (int c = 0; c < 26; c++) if (cnt[c] > 0) letters.add(c);
        letters.sort((x, y) -> cnt[x] != cnt[y] ? cnt[y] - cnt[x] : first[x] - first[y]);
        StringBuilder sb = new StringBuilder();
        for (int c : letters) for (int k = 0; k < cnt[c]; k++) sb.append((char) ('a' + c));
        System.out.println(sb);
    }
}
