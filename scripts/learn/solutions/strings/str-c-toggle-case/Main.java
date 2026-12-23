import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        char[] s = in.readLine().toCharArray();
        for (int i = 0; i < s.length; i++) {
            char c = s[i];
            if (c >= 'a' && c <= 'z') s[i] = (char) (c - 'a' + 'A');
            else if (c >= 'A' && c <= 'Z') s[i] = (char) (c - 'A' + 'a');
        }
        System.out.println(new String(s));
    }
}
