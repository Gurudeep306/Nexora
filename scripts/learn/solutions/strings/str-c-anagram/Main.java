import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String a = in.readLine().trim(), b = in.readLine().trim();
        int[] cnt = new int[26];
        for (int i = 0; i < a.length(); i++) cnt[a.charAt(i) - 'a']++;
        for (int i = 0; i < b.length(); i++) cnt[b.charAt(i) - 'a']--;
        boolean ok = true;
        for (int k = 0; k < 26; k++) if (cnt[k] != 0) ok = false;
        System.out.println(ok ? "YES" : "NO");
    }
}
