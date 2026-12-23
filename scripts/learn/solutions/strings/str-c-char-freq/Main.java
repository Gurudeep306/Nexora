import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] cnt = new int[26];
        for (int i = 0; i < s.length(); i++) cnt[s.charAt(i) - 'a']++;
        StringBuilder out = new StringBuilder();
        for (int k = 0; k < 26; k++)
            if (cnt[k] > 0) out.append((char) ('a' + k)).append(' ').append(cnt[k]).append('\n');
        System.out.print(out);
    }
}
