import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String t = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < t.length(); ) {
            char ch = t.charAt(i++);
            int k = 0;
            while (i < t.length() && Character.isDigit(t.charAt(i))) k = k * 10 + (t.charAt(i++) - '0');   // all the digits
            for (int r = 0; r < k; r++) out.append(ch);
        }
        System.out.println(out);
    }
}
