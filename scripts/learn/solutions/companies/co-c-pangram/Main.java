import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String line = new BufferedReader(new InputStreamReader(System.in)).readLine();
        boolean[] seen = new boolean[26];
        for (char ch : line.toCharArray()) {
            char l = Character.toLowerCase(ch);                  // case does not matter
            if (l >= 'a' && l <= 'z') seen[l - 'a'] = true;
        }
        boolean ok = true;
        for (boolean b : seen) if (!b) ok = false;
        System.out.println(ok ? "YES" : "NO");
    }
}
