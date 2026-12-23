import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String text = br.readLine().trim();
        int m = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        HashSet<String> dict = new HashSet<>();
        int L = 0;
        for (int i = 0; i < m; i++) { String w = st.nextToken(); L = Math.max(L, w.length()); dict.add(w); }
        int n = text.length();
        boolean[] ok = new boolean[n + 1];
        ok[0] = true;                                      // the empty prefix is cut
        for (int i = 1; i <= n; i++)
            for (int len = 1; len <= L && len <= i && !ok[i]; len++)
                if (ok[i - len] && dict.contains(text.substring(i - len, i))) ok[i] = true;   // last piece is a word
        System.out.println(ok[n] ? "YES" : "NO");
    }
}
