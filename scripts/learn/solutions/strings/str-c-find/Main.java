import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String t = in.readLine().trim(), p = in.readLine().trim();
        int n = t.length(), m = p.length(), ans = -1;
        for (int i = 0; i + m <= n && ans == -1; i++) {
            int j = 0;
            while (j < m && t.charAt(i + j) == p.charAt(j)) j++;
            if (j == m) ans = i;
        }
        System.out.println(ans);
    }
}
