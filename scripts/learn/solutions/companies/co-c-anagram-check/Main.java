import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        int[] cnt = new int[26];
        for (int i = 0; i < a.length(); i++) cnt[a.charAt(i) - 'a']++;   // letters of a
        for (int i = 0; i < b.length(); i++) cnt[b.charAt(i) - 'a']--;   // cancel with letters of b
        boolean ok = a.length() == b.length();
        for (int x : cnt) if (x != 0) ok = false;
        System.out.println(ok ? "YES" : "NO");
    }
}
