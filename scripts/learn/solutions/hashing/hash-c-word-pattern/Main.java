import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String p = br.readLine().trim();
        String[] w = br.readLine().trim().split("\\s+");
        boolean ok = p.length() == w.length;
        HashMap<Character, String> pw = new HashMap<>();
        HashMap<String, Character> wp = new HashMap<>();
        for (int i = 0; ok && i < p.length(); i++) {
            char c = p.charAt(i);
            String a = pw.get(c);
            Character b = wp.get(w[i]);
            if (a == null && b == null) { pw.put(c, w[i]); wp.put(w[i], c); }
            else if (a == null || b == null || !a.equals(w[i]) || b != c) ok = false;
        }
        System.out.println(ok ? "YES" : "NO");
    }
}
