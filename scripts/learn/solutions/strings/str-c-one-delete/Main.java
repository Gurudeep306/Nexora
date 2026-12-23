import java.io.*;

public class Main {
    static boolean pal(String s, int i, int j) {
        while (i < j) if (s.charAt(i++) != s.charAt(j--)) return false;
        return true;
    }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int i = 0, j = s.length() - 1;
        while (i < j && s.charAt(i) == s.charAt(j)) { i++; j--; }
        boolean ok = i >= j || pal(s, i + 1, j) || pal(s, i, j - 1);
        System.out.println(ok ? "YES" : "NO");
    }
}
