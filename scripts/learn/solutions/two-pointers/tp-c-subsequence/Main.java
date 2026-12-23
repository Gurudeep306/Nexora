import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        int i = 0;
        for (int j = 0; j < t.length(); j++)
            if (i < s.length() && s.charAt(i) == t.charAt(j)) i++;
        System.out.println(i == s.length() ? "YES" : "NO");
    }
}
