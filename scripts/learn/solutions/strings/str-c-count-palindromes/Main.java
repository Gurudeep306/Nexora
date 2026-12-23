import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        long total = 0;
        for (int c = 0; c < n; c++)
            for (int e = 0; e < 2; e++)
                for (int lo = c, hi = c + e; lo >= 0 && hi < n && s.charAt(lo) == s.charAt(hi); lo--, hi++) total++;
        System.out.println(total);
    }
}
