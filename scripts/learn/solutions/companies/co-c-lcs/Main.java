import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        int m = b.length();
        int[] prev = new int[m + 1], cur = new int[m + 1];
        for (int i = 0; i < a.length(); i++) {
            char ch = a.charAt(i);
            for (int j = 1; j <= m; j++)
                cur[j] = (ch == b.charAt(j - 1)) ? prev[j - 1] + 1        // the two last letters match
                                                 : Math.max(prev[j], cur[j - 1]);   // drop one of them
            int[] t = prev; prev = cur; cur = t;
        }
        System.out.println(prev[m]);
    }
}
