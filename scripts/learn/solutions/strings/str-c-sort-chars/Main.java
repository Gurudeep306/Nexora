import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] cnt = new int[26];
        for (int i = 0; i < s.length(); i++) cnt[s.charAt(i) - 'a']++;
        StringBuilder out = new StringBuilder();
        for (int k = 0; k < 26; k++)
            for (int t = 0; t < cnt[k]; t++) out.append((char) ('a' + k));
        System.out.println(out);
    }
}
