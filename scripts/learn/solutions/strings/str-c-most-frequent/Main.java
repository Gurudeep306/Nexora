import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] cnt = new int[26];
        for (int i = 0; i < s.length(); i++) cnt[s.charAt(i) - 'a']++;
        int best = 0;
        for (int k = 1; k < 26; k++) if (cnt[k] > cnt[best]) best = k;
        System.out.println((char) ('a' + best) + " " + cnt[best]);
    }
}
