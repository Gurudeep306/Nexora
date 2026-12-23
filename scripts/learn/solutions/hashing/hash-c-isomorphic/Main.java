import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        if (a.length() != b.length()) { System.out.println("NO"); return; }
        int[] st = new int[26], ts = new int[26];       // letter + 1 it maps to, 0 = unmapped
        for (int i = 0; i < a.length(); i++) {
            int x = a.charAt(i) - 'a', y = b.charAt(i) - 'a';
            if (st[x] == 0 && ts[y] == 0) { st[x] = y + 1; ts[y] = x + 1; }
            else if (st[x] != y + 1 || ts[y] != x + 1) { System.out.println("NO"); return; }
        }
        System.out.println("YES");
    }
}
