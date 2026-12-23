import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        int[] d = new int[26];
        for (int i = 0; i < a.length(); i++) d[a.charAt(i) - 'a']++;
        for (int i = 0; i < b.length(); i++) d[b.charAt(i) - 'a']--;
        boolean ok = true;
        for (int x : d) if (x != 0) ok = false;
        System.out.println(ok ? "YES" : "NO");
    }
}
