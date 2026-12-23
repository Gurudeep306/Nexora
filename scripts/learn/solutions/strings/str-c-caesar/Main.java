import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int k = (int) (Long.parseLong(in.readLine().trim()) % 26);
        char[] s = in.readLine().toCharArray();
        for (int i = 0; i < s.length; i++) {
            char c = s[i];
            if (c >= 'a' && c <= 'z') s[i] = (char) ('a' + (c - 'a' + k) % 26);
            else if (c >= 'A' && c <= 'Z') s[i] = (char) ('A' + (c - 'A' + k) % 26);
        }
        System.out.println(new String(s));
    }
}
