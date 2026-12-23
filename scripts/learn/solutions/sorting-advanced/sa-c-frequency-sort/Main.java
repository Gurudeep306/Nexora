import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String w = br.readLine().trim();
        int[] cnt = new int[26];
        for (int i = 0; i < w.length(); i++) cnt[w.charAt(i) - 'a']++;
        List<Integer> order = new ArrayList<>();
        for (int c = 0; c < 26; c++) if (cnt[c] > 0) order.add(c);
        order.sort((x, y) -> cnt[x] != cnt[y] ? cnt[y] - cnt[x] : x - y);
        StringBuilder sb = new StringBuilder();
        for (int c : order) for (int k = 0; k < cnt[c]; k++) sb.append((char) ('a' + c));
        System.out.println(sb);
    }
}
