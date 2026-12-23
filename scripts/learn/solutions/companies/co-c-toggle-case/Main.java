import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().toCharArray();
        for (int i = 0; i < s.length; i++) {
            if (Character.isUpperCase(s[i])) s[i] = Character.toLowerCase(s[i]);
            else if (Character.isLowerCase(s[i])) s[i] = Character.toUpperCase(s[i]);   // others unchanged
        }
        System.out.println(new String(s));
    }
}
