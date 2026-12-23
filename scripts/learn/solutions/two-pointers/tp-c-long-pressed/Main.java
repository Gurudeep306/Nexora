import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String name = br.readLine().trim(), typed = br.readLine().trim();
        int i = 0;
        boolean ok = true;
        for (int j = 0; j < typed.length(); j++) {
            char c = typed.charAt(j);
            if (i < name.length() && name.charAt(i) == c) i++;
            else if (j > 0 && c == typed.charAt(j - 1)) continue;
            else { ok = false; break; }
        }
        System.out.println(ok && i == name.length() ? "YES" : "NO");
    }
}
