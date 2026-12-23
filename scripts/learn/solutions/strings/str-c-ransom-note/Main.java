import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String note = in.readLine().trim(), mag = in.readLine().trim();
        int[] cnt = new int[26];
        for (int i = 0; i < mag.length(); i++) cnt[mag.charAt(i) - 'a']++;
        boolean ok = true;
        for (int i = 0; i < note.length() && ok; i++)
            if (--cnt[note.charAt(i) - 'a'] < 0) ok = false;
        System.out.println(ok ? "YES" : "NO");
    }
}
